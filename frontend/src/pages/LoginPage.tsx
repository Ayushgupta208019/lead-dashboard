import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import { Loader } from "../components/Spinner";
import { useAuth } from "../context/AuthContext";
import { ApiClientError } from "../lib/api";
import { AuthShell } from "./AuthShell";

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    try {
      setIsSubmitting(true);
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to log in.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage leads, filters, exports, and team workflows."
      footerText="New here?"
      footerLabel="Create an account"
      footerLink="/register"
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field id="email" label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <Field
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        <Button className="w-full" disabled={isSubmitting} type="submit">
          {isSubmitting ? <Loader label="Signing in" /> : "Sign in"}
        </Button>
      </form>
    </AuthShell>
  );
};

