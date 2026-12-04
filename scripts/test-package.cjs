const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

const root = path.resolve(__dirname, '..');
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'checkbox-consumer-'));
try {
  const archive = path.join(temporary, 'checkbox.tgz');
  execFileSync('yarn', ['pack', '--filename', archive], {
    cwd: path.join(root, 'src'),
    stdio: 'inherit',
  });
  const consumer = path.join(temporary, 'consumer');
  const modules = path.join(consumer, 'node_modules');
  const scope = path.join(modules, '@react-native-community');
  fs.mkdirSync(scope, {recursive: true});
  execFileSync('tar', ['-xf', archive, '-C', scope]);
  const packaged = path.join(scope, 'checkbox');
  fs.renameSync(path.join(scope, 'package'), packaged);
  for (const name of ['react', 'react-native', '@types', 'csstype']) {
    const installed = path.join(root, 'node_modules', name);
    assert.ok(fs.existsSync(installed), `Missing development dependency: ${name}`);
    fs.symlinkSync(installed, path.join(modules, name), 'dir');
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(packaged, 'package.json')));
  assert.equal(manifest.codegenConfig.jsSrcsDir, 'js');
  for (const filename of [
    'dist/js/CheckBox.android.js',
    'dist/js/CheckBox.ios.js',
    'dist/js/CheckBox.windows.js',
    manifest.types,
    'js/RNCCheckboxNativeComponent.ts',
    'js/NativeCheckboxModule.ts',
    'LICENSE',
    'android/build.gradle',
  ]) {
    assert.ok(fs.existsSync(path.join(packaged, filename)), `Missing packaged file: ${filename}`);
  }
  assert.ok(!fs.existsSync(path.join(packaged, 'js/__test__')), 'Tests leaked into package');
  fs.writeFileSync(path.join(consumer, 'package.json'), JSON.stringify({
    private: true,
    dependencies: {
      '@react-native-community/checkbox': manifest.version,
      react: '19.3.0',
      'react-native': '0.88.1',
    },
  }));
  fs.copyFileSync(path.join(root, 'tests/consumer/index.tsx'), path.join(consumer, 'index.tsx'));
  fs.writeFileSync(path.join(consumer, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      jsx: 'react',
      module: 'Node16',
      moduleResolution: 'Node16',
      customConditions: ['react-native'],
      esModuleInterop: true,
    },
    include: ['index.tsx'],
  }));
  execFileSync(process.execPath, [
    path.join(root, 'node_modules/typescript/bin/tsc'),
    '-p', path.join(consumer, 'tsconfig.json'),
  ], {stdio: 'inherit'});
  execFileSync(process.execPath, [
    path.join(root, 'node_modules/react-native/scripts/generate-codegen-artifacts.js'),
    '-p', consumer, '-o', path.join(temporary, 'codegen'), '-t', 'all',
  ], {stdio: 'inherit'});
  for (const filename of [
    'android/app/build/generated/source/codegen/jni/CMakeLists.txt',
    'build/generated/ios/ReactCodegen/RNCCheckboxSpec/RNCCheckboxSpec.h',
  ]) {
    assert.ok(
      fs.existsSync(path.join(temporary, 'codegen', filename)),
      `Missing native Codegen output: ${filename}`,
    );
  }
  console.log('Packed consumer JSX/ref types and iOS/Android Codegen passed without patches.');
} finally {
  fs.rmSync(temporary, {recursive: true, force: true});
}
