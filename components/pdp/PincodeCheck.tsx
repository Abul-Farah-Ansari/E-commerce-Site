"use client";

import { useId, useState, type FormEvent } from "react";

/*
  UI only. Shown when NEXT_PUBLIC_PINCODE_CHECK is "true"; there is no
  delivery estimate backend yet, so it only validates the format.
*/
export default function PincodeCheck() {
  const inputId = useId();
  const [pincode, setPincode] = useState("");
  const [message, setMessage] = useState("See delivery dates for your area before you order.");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      setMessage("Please enter a valid 6-digit pincode.");
      return;
    }

    setMessage(`Delivery estimates for ${pincode} are coming soon.`);
  };

  return (
    <form className="pdp-pincode" onSubmit={handleSubmit} noValidate>
      <label htmlFor={inputId}>Check delivery</label>
      <div>
        <input
          id={inputId}
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          placeholder="Enter pincode"
          value={pincode}
          onChange={(event) => setPincode(event.target.value.replace(/\D/g, ""))}
        />
        <button type="submit">Check</button>
      </div>
      <p aria-live="polite">{message}</p>
    </form>
  );
}
