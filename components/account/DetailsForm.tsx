"use client";

import {
  startTransition,
  useActionState,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { adminField, adminLabel } from "@/components/admin/fields";
import { Button } from "@/components/ui/Button";
import { updateDetails, type DetailsState } from "@/app/actions/details";
import { BIRTH_MONTHS, BIRTH_YEARS } from "@/lib/dob";
import type { ProfileDetails } from "@/lib/profile";

/** Phone, birth month/year and zip code: the details collected at sign-up. */
export function DetailsForm({
  details,
  look,
}: {
  details: ProfileDetails;
  look: "paper" | "admin";
}) {
  const paper = look === "paper";
  const [birthYear, birthMonth] = details.dob.split("-");
  const [values, setValues] = useState({
    phone: details.phone,
    zipcode: details.zipcode,
    birth_month: birthMonth,
    birth_year: birthYear,
  });
  // The confirmation steps aside as soon as somebody edits again.
  const [edited, setEdited] = useState(false);
  const [state, formAction, pending] = useActionState(
    async (prev: DetailsState, formData: FormData) => {
      setEdited(false);
      return updateDetails(prev, formData);
    },
    {},
  );

  function set(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setValues({ ...values, [e.target.name]: e.target.value });
    setEdited(true);
  }

  // React resets a form after its `action` runs, which puts the birth month and
  // year back to their old values even though they're controlled. Submitting by
  // hand skips that reset.
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form
      onSubmit={submit}
      className={paper ? "form-paper" : "flex flex-col items-start gap-5"}
      style={{ maxWidth: 420 }}
    >
      <div className={paper ? "field" : "w-full"}>
        <label htmlFor="phone" className={paper ? undefined : adminLabel}>
          Phone
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          required
          maxLength={40}
          autoComplete="tel"
          value={values.phone}
          onChange={set}
          className={paper ? undefined : adminField}
        />
      </div>

      <div role="group" aria-labelledby="dob-label" className={paper ? "field" : "w-full"}>
        <span id="dob-label" className={paper ? "lbl" : adminLabel}>
          Date of birth
        </span>
        <div className="grid grid-cols-2 gap-4">
          <select
            name="birth_month"
            aria-label="Birth month"
            required
            value={values.birth_month}
            onChange={set}
            className={paper ? undefined : adminField}
          >
            <option value="" disabled>
              MM
            </option>
            {BIRTH_MONTHS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <select
            name="birth_year"
            aria-label="Birth year"
            required
            value={values.birth_year}
            onChange={set}
            className={paper ? undefined : adminField}
          >
            <option value="" disabled>
              YYYY
            </option>
            {BIRTH_YEARS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={paper ? "field" : "w-full"}>
        <label htmlFor="zipcode" className={paper ? undefined : adminLabel}>
          Zip code
        </label>
        <input
          id="zipcode"
          name="zipcode"
          required
          maxLength={20}
          inputMode="numeric"
          autoComplete="postal-code"
          value={values.zipcode}
          onChange={set}
          className={paper ? undefined : adminField}
        />
      </div>

      {state.error && (
        <p role="alert" className={paper ? "formerr" : "text-[14px] font-semibold text-red"}>
          {state.error}
        </p>
      )}
      {state.ok && !edited && (
        <p role="status" className="mb-[18px] text-[14.5px] font-semibold text-green">
          Details saved.
        </p>
      )}

      {paper ? (
        <button type="submit" disabled={pending} className="btn btn--red">
          {pending ? "Saving…" : "Save details"}
        </button>
      ) : (
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save details"}
        </Button>
      )}
    </form>
  );
}
