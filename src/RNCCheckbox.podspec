require 'json'

package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

Pod::Spec.new do |s|
  s.name         = "RNCCheckbox"
  s.version      = package['version']
  s.summary      = package['description']
  s.license      = package['license']

  s.authors      = package['author']
  s.homepage     = package['homepage']

  s.description  = package['description']
  s.platforms    = { :ios => min_ios_version_supported }

  s.source       = { :git => "https://github.com/dsolimando/react-native-checkbox.git", :tag => "v#{s.version}" }
  s.source_files  = "ios/**/*.{h,m}"
  s.dependency 'BEMCheckBox', '~> 1.4'
  install_modules_dependencies(s)

end
