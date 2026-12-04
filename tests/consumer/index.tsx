import React from 'react';
import CheckBox from '@react-native-community/checkbox';

const checkbox = React.createRef<CheckBox>();

export const ConsumerCheckbox = () => (
  <CheckBox
    ref={checkbox}
    value={false}
    disabled={false}
    boxType="square"
    tintColors={{true: '#000000', false: '#ffffff'}}
    onValueChange={(checked: boolean) => {
      if (checked) checkbox.current?.measure(() => {});
    }}
  />
);
