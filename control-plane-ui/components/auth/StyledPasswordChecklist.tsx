import PasswordChecklist from "react-password-checklist";
import React from "react";

export function StyledPasswordChecklist(props: { value: string, onChange: (isValid) => void }) {
    return <PasswordChecklist
        rules={["minLength", "number", "lowercase"]}
        minLength={8}
        value={props.value}
        onChange={props.onChange}
    />;
}