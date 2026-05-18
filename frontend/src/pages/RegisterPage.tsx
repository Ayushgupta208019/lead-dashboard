import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Field, SelectField } from "../components/Field";
import { Loader } from "../components/Spinner";
import { useAuth } from "../context/AuthContext";
import { ApiClientError } from "../lib/api";
import type { UserRole } from "../types/api";
import { AuthShell } from "./AuthShell";

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "sales" as UserRole
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (form.name.trim().length < 2 || !form.email || form.password.length < 8) {
      setError("Enter a valid name, email, and password with at least 8 characters.");
      return;
    }

    try {
      setIsSubmitting(true);
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to create account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create account"
      subtitle="Start with Admin access or join as a Sales user for scoped lead management."
      footerText="Already have an account?"
      footerLabel="Sign in"
      footerLink="/login"
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field id="name" label="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        <Field id="email" label="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <Field
          id="password"
          label="Password"
          type="password"
          minLength={8}
          value={form.password}
          onChange={(event) => setForm({ ...form, password: event.target.value })}
        />
        <SelectField
          id="role"
          label="Role"
          value={form.role}
          onChange={(event) => setForm({ ...form, role: event.target.value as UserRole })}
          options={[
            { label: "Sales User", value: "sales" },
            { label: "Admin", value: "admin" }
          ]}
        />
        {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        <Button className="w-full" disabled={isSubmitting} type="submit">
          {isSubmitting ? <Loader label="Creating account" /> : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
};

