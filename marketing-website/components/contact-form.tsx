"use client";

import { useForm, ValidationError } from "@formspree/react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const formId = "maeqrkdg";

export function ContactForm() {
  const [state, handleSubmit] = useForm(formId);

  if (state.succeeded) {
    return (
      <div className="contact-form" role="status" aria-live="polite">
        <p className="form-message">Thanks — we’ll be in touch.</p>
      </div>
    );
  }

  const nameHasError = Boolean(state.errors?.getFieldErrors("name").length);
  const emailHasError = Boolean(state.errors?.getFieldErrors("email").length);

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <input
        type="hidden"
        name="_subject"
        value="New Portmento contact request"
      />
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="contact-name">Your name</label>
          <Input
            id="contact-name"
            name="name"
            placeholder="Your name"
            autoComplete="name"
            maxLength={100}
            required
            aria-invalid={nameHasError}
            aria-describedby="contact-name-error"
          />
          <ValidationError
            id="contact-name-error"
            className="form-field-error"
            field="name"
            errors={state.errors}
            role="alert"
          />
        </div>
        <div className="form-field">
          <label htmlFor="contact-email">Email address</label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            maxLength={254}
            required
            aria-invalid={emailHasError}
            aria-describedby="contact-email-error"
          />
          <ValidationError
            id="contact-email-error"
            className="form-field-error"
            field="email"
            errors={state.errors}
            role="alert"
          />
        </div>
      </div>
      <div className="contact-form-honeypot" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          id="contact-website"
          name="_gotcha"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <ValidationError
        className="form-error-summary"
        role="alert"
        errors={state.errors}
      />
      <div className="form-bottom">
        <p aria-live="polite" className="form-message">
          {state.submitting ? "Sending…" : ""}
        </p>
        <Button
          type="submit"
          className="pill-button pill-button--dark"
          disabled={state.submitting}
        >
          {state.submitting ? "Sending…" : "Submit"}
          <ArrowUpRight size={17} aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}
