"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect, useRef, useState, useTransition, type FormEvent } from "react";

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
  // The form also works without scripts. With them, handleSubmit takes over so that a lost connection becomes a message here.
  const [posted, formAction] = useActionState(sendContact, initialState);
  const [answer, setAnswer] = useState<ContactState>();
  const [pending, startTransition] = useTransition();
  const state = answer ?? posted;
  // Client-side errors give instant feedback; the server re-validates everything.
  const [clientErrors, setClientErrors] = useState<ContactState["fieldErrors"]>();
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const fieldErrors = clientErrors ?? state.fieldErrors ?? {};
  const values = state.status === "error" ? state.values : undefined;

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
    if (state.status !== "idle") statusRef.current?.focus();
  }, [state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const errors = validateContact(
      normalizeContact({
        name: data.get("name"),
        email: data.get("email"),
        message: data.get("message"),
      }),
    );
    if (Object.keys(errors).length > 0) {
      setClientErrors(errors);
      const first = (["name", "email", "message"] as const).find((field) => errors[field]);
      if (first) event.currentTarget.querySelector<HTMLElement>(`#contact-${first}`)?.focus();
      return;
    }
    setClientErrors(undefined);
    startTransition(async () => {
      setAnswer(await sendContact(state, data).catch((): ContactState => ({ status: "error", code: "failed" })));
    });
  }

  function clearError(field: ContactField) {
    if (clientErrors?.[field]) setClientErrors({ ...clientErrors, [field]: undefined });
  }

  const showStatus = !clientErrors && state.status !== "idle" && !pending;

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending}
      className="space-y-7"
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
            rows={4}
            maxLength={CONTACT_LIMITS.messageMax}
            defaultValue={values?.message}
            className={cn(props.className, "min-h-32 resize-y")}
          />
        )}
      </Field>

      {/* Honeypot: hidden from people and assistive tech, filled by naive bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-company">Company</label>
        <input id="contact-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-x-7 gap-y-3 pt-1">
        <Button type="submit" size="lg" disabled={pending} className="h-12 min-w-40 cursor-pointer rounded-lg px-6 text-base">
          {pending ? t("sending") : t("send")}
        </Button>
        <a
          href={`mailto:${email}`}
          className="link-line inline-flex min-h-11 items-center text-[0.9375rem] text-muted-foreground"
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
          <p className="leading-relaxed">{t("success")}</p>
        ) : null}
        {showStatus && state.status === "error" ? (
          <p className="leading-relaxed text-destructive">{t(`errors.${state.code ?? "failed"}`)}</p>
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
    <div>
      <label htmlFor={id} className="block text-[0.9375rem] text-muted-foreground">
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
          "mt-1 block w-full border-b bg-transparent py-2.5 text-lg transition-[border-color,box-shadow] duration-200 focus-visible:border-celestial focus-visible:shadow-[0_1px_0_0_var(--celestial)] focus-visible:outline-none",
          error ? "border-destructive" : "border-input",
        ),
      })}
      {error ? (
        <p id={errorId} className="mt-2 text-[0.9375rem] text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
