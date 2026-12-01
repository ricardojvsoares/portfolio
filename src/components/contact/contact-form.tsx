"use client";

import { CheckCircle2, CircleAlert, LoaderCircle, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";

import { sendContact } from "@/app/contact/actions";
import { Button } from "@/components/ui/button";
import {
  CONTACT_LIMITS,
  normalizeContact,
  validateContact,
  type ContactField,
  type ContactState,
} from "@/lib/contact";
import { cn } from "@/lib/utils";

const initialState: ContactState = { status: "idle" };

export function ContactForm({ email }: { email: string }) {
  const t = useTranslations("Contact");
  const [state, formAction, pending] = useActionState(sendContact, initialState);
  // Client-side errors give instant feedback; the server re-validates everything.
  const [clientErrors, setClientErrors] = useState<ContactState["fieldErrors"]>();
  const statusRef = useRef<HTMLDivElement>(null);

  const fieldErrors = clientErrors ?? state.fieldErrors ?? {};
  const values = state.status === "error" ? state.values : undefined;

  useEffect(() => {
    // React resets the form after the action; defaultValue restores input after a server error.
    if (state.status !== "idle") statusRef.current?.focus();
  }, [state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget);
    const errors = validateContact(
      normalizeContact({
        name: data.get("name"),
        email: data.get("email"),
        message: data.get("message"),
      }),
    );
    if (Object.keys(errors).length > 0) {
      event.preventDefault();
      setClientErrors(errors);
      const first = (["name", "email", "message"] as const).find((field) => errors[field]);
      if (first) event.currentTarget.querySelector<HTMLElement>(`#contact-${first}`)?.focus();
      return;
    }
    setClientErrors(undefined);
  }

  function clearError(field: ContactField) {
    if (clientErrors?.[field]) setClientErrors({ ...clientErrors, [field]: undefined });
  }

  const showStatus = !clientErrors && state.status !== "idle" && !pending;

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending}
      className="space-y-5"
    >
      <Field
        field="name"
        label={t("name")}
        error={fieldErrors.name && t(`errors.${fieldErrors.name}`)}
        onInput={() => clearError("name")}
      >
        {(props) => (
          <input
            {...props}
            type="text"
            autoComplete="name"
            maxLength={CONTACT_LIMITS.name}
            placeholder={t("namePlaceholder")}
            defaultValue={values?.name}
          />
        )}
      </Field>
      <Field
        field="email"
        label={t("email")}
        error={fieldErrors.email && t(`errors.${fieldErrors.email}`)}
        onInput={() => clearError("email")}
      >
        {(props) => (
          <input
            {...props}
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            maxLength={CONTACT_LIMITS.email}
            placeholder={t("emailPlaceholder")}
            defaultValue={values?.email}
          />
        )}
      </Field>
      <Field
        field="message"
        label={t("message")}
        error={fieldErrors.message && t(`errors.${fieldErrors.message}`)}
        onInput={() => clearError("message")}
      >
        {(props) => (
          <textarea
            {...props}
            rows={6}
            maxLength={CONTACT_LIMITS.messageMax}
            placeholder={t("messagePlaceholder")}
            defaultValue={values?.message}
            className={cn(props.className, "min-h-36 resize-y")}
          />
        )}
      </Field>

      {/* Honeypot: hidden from people and assistive tech, filled by naive bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-company">Company</label>
        <input id="contact-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center">
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="h-11 rounded-md px-5 sm:min-w-44"
        >
          {pending ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <Send aria-hidden="true" />
          )}
          {pending ? t("sending") : t("send")}
        </Button>
        <a
          href={`mailto:${email}`}
          className="inline-flex min-h-11 items-center text-sm text-muted-foreground underline-offset-4 transition-colors duration-200 hover:text-phosphor hover:underline"
        >
          {t("orEmail")}
        </a>
      </div>

      <div
        ref={statusRef}
        tabIndex={-1}
        role={showStatus && state.status === "error" ? "alert" : "status"}
        aria-live="polite"
        className="outline-none"
      >
        {showStatus && state.status === "success" ? (
          <p className="flex items-start gap-2.5 rounded-lg border border-phosphor/40 bg-phosphor/10 px-4 py-3 text-sm text-foreground">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-phosphor" />
            {t("success")}
          </p>
        ) : null}
        {showStatus && state.status === "error" ? (
          <p className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-foreground">
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
            {t(`errors.${state.code ?? "failed"}`)}
          </p>
        ) : null}
      </div>
    </form>
  );
}

type ControlProps = {
  id: string;
  name: ContactField;
  required: true;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
  onInput: () => void;
  className: string;
};

function Field({
  field,
  label,
  error,
  onInput,
  children,
}: {
  field: ContactField;
  label: string;
  error?: string;
  onInput: () => void;
  children: (props: ControlProps) => React.ReactNode;
}) {
  const id = `contact-${field}`;
  const errorId = `${id}-error`;

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
      </label>
      {children({
        id,
        name: field,
        required: true,
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? errorId : undefined,
        onInput,
        className: cn(
          "block w-full rounded-md border bg-background/70 px-3.5 py-2.5 text-base text-foreground transition-[border-color,box-shadow] duration-200 placeholder:text-muted-foreground focus-visible:border-phosphor focus-visible:ring-3 focus-visible:ring-phosphor/20 focus-visible:outline-none sm:text-sm",
          error ? "border-destructive" : "border-input",
        ),
      })}
      {error ? (
        <p id={errorId} className="flex items-center gap-1.5 text-sm text-destructive">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
