/**
 * AthleteRunRpePicker.tsx — Compatibilidad: el run usa AthleteRunEffortPicker.
 * Se mantiene el nombre para no romper imports mientras el logger habla por escala.
 */

import React from "react";
import { AthleteRunEffortPicker } from "./AthleteRunEffortPicker";

export interface AthleteRunRpePickerProps {
    value: number | null;
    onChange: (value: number | null) => void;
    hideHeader?: boolean;
}

export const AthleteRunRpePicker: React.FC<AthleteRunRpePickerProps> = ({
    value,
    onChange,
    hideHeader = false,
}) => {
    return (
        <AthleteRunEffortPicker
            prescribedCharacter="rpe"
            value={value}
            onChange={onChange}
            hideHeader={hideHeader}
        />
    );
};
