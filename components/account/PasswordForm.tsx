"use client";

import { useActionState, useState } from "react";
import { adminField, adminLabel } from "@/components/admin/fields";
import { Button } from "@/components/ui/Button";
import { changePassword, type PasswordState } from "@/app/actions/password";

const FIELDS = [
  { name: "current_password", label: "Old password", autoComplete: "current-password" },
  { name: "new_password", label: "New password", autoComplete: "new-password" },
  { name: "confirm_password", label: "Confirm new password", autoComplete: "new-password" },
] as const;

const EMPTY = { current_password: "", new_password: "", confirm_password: "" };

/** Old / new / confirm. `look` picks the visual system: the members area is on
 *  the redesign's ruled-line forms, the admin is still on the poster system. */
export function PasswordForm({ email, look }: { email: string | null; look: "paper" | "admin" }) {
  const paper = look === "paper";
  // Controlled, so a wrong old password doesn't wipe the new one (React resets
  // uncontrolled fields after every action).
  const [values, setValues] = useState(EMPTY);
  const [state, formAction, pending] = useActionState(
    async (prev: PasswordState, formData: FormData) => {
      const result = await changePassword(prev, formData);
      if (result.ok) setValues(EMPTY);
      return result;
    },
    {},
  );

  const mismatch =
    values.confirm_password.length > 0 && values.confirm_password !== values.new_password;
  const error = mismatch ? "Those new passwords don't match." : state.error;
  // The confirmation steps aside as soon as somebody starts typing again.
  const done = state.ok && Object.values(values).every((v) => v === "");

  return (
    <form
      action={formAction}
      className={paper ? "form-paper" : "flex flex-col items-start gap-5"}
      style={{ maxWidth: 420 }}
    >
      {/* Tells a password manager which account to update. */}
      <input type="text" name="username" autoComplete="username" value={email ?? ""} readOnly hidden />
      {FIELDS.map(({ name, label, autoComplete }) => (
        <div key={name} className={paper ? "field" : "w-full"}>
          <label htmlFor={name} className={paper ? undefined : adminLabel}>
            {label}
          </label>
          <input
            id={name}
            name={name}
            type="password"
            required
            autoComplete={autoComplete}
            value={values[name]}
            onChange={(e) => setValues({ ...values, [name]: e.target.value })}
            className={paper ? undefined : adminField}
          />
        </div>
      ))}

      {error && (
        <p role="alert" className={paper ? "formerr" : "text-[14px] font-semibold text-red"}>
          {error}
        </p>
      )}
      {done && (
        <p role="status" className="mb-[18px] text-[14.5px] font-semibold text-green">
          Password changed. Use the new one on gladiators.nyc too.
        </p>
      )}

      {paper ? (
        <button type="submit" disabled={pending || mismatch} className="btn btn--red">
          {pending ? "Saving…" : "Change password"}
        </button>
      ) : (
        <Button type="submit" disabled={pending || mismatch}>
          {pending ? "Saving…" : "Change password"}
        </Button>
      )}
    </form>
  );
}
