import * as React from 'react';
import {fireEvent, render} from '@testing-library/react-native';
import type {ViewProps} from 'react-native';
import AndroidCheckbox from '../CheckBox.android';

const mockSetNativeProps = jest.fn();
const mockMeasure = jest.fn();

jest.mock('../AndroidCheckBoxNativeComponent', () => {
  const ReactModule: typeof React = require('react');
  return {
    __esModule: true,
    default: ReactModule.forwardRef<
      {setNativeProps: typeof mockSetNativeProps; measure: typeof mockMeasure},
      ViewProps
    >((props, ref) => {
      ReactModule.useImperativeHandle(ref, () => ({
        setNativeProps: mockSetNativeProps,
        measure: mockMeasure,
      }));
      return ReactModule.createElement('AndroidCheckBox', props);
    }),
  };
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Android CheckBox controlled behavior', () => {
  it.each([false, true])(
    'restores the native `on` prop to %s before reporting the tapped value',
    (value) => {
      const onChange = jest.fn();
      const onValueChange = jest.fn();
      const {getByTestId} = render(
        <AndroidCheckbox
          testID="checkbox"
          value={value}
          onChange={onChange}
          onValueChange={onValueChange}
        />,
      );
      const event = {nativeEvent: {value: !value, target: 7}};

      fireEvent(getByTestId('checkbox'), 'change', event);

      expect(mockSetNativeProps).toHaveBeenLastCalledWith({on: value});
      expect(onChange).toHaveBeenCalledWith(event);
      expect(onValueChange).toHaveBeenCalledWith(!value);
      expect(mockSetNativeProps.mock.invocationCallOrder[0]).toBeLessThan(
        onChange.mock.invocationCallOrder[0],
      );
    },
  );

  it('forwards the native imperative ref and controlled prop updates', () => {
    const ref = React.createRef<React.ElementRef<typeof AndroidCheckbox>>();
    const {getByTestId, rerender} = render(
      <AndroidCheckbox testID="checkbox" ref={ref} value={false} />,
    );

    ref.current?.measure(() => {});
    expect(mockMeasure).toHaveBeenCalledTimes(1);
    expect(getByTestId('checkbox').props.on).toBe(false);

    rerender(<AndroidCheckbox testID="checkbox" ref={ref} value={true} />);
    expect(getByTestId('checkbox').props.on).toBe(true);
  });
});
