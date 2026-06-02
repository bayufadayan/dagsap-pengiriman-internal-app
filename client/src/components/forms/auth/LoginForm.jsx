import { useState } from "react";
import { Alert, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

import { MyInputField } from "@/components/ui/MyInputField";
import MyTextLink from "@/components/ui/MyTextLink";
import { MyButton } from "@/components/ui/MyButton";

import useAuthStore from "@/stores/authStore";
import { getRedirectPathByRole } from "@/lib/constants/auth";

export default function LoginForm() {
  const navigate = useNavigate();

  const { login, isLoading, error, clearError } = useAuthStore();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    if (error) {
      clearError();
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      const user = await login({
        email: form.email,
        password: form.password,
      });

      const redirectPath = getRedirectPathByRole(user.role);

      navigate(redirectPath, { replace: true });
    } catch {
      // Error
    }
  }

  return (
    <Form className="d-flex flex-column gap-3" onSubmit={handleSubmit}>
      {error && (
        <Alert variant="danger" className="small rounded-3 mb-0">
          {error}
        </Alert>
      )}

      <MyInputField
        id="email"
        name="email"
        label="Email"
        placeholder="Email"
        type="email"
        value={form.email}
        onChange={handleChange}
        disabled={isLoading}
        autoComplete="email"
      />

      <MyInputField
        id="password"
        name="password"
        label="Kata sandi"
        placeholder="Kata sandi"
        type="password"
        value={form.password}
        onChange={handleChange}
        disabled={isLoading}
        autoComplete="current-password"
      />

      <MyTextLink
        to="/forgot-password"
        className="text-decoration-underline align-self-end"
        style={{ textUnderlineOffset: "3px" }}
      >
        Lupa kata sandi
      </MyTextLink>

      <MyButton type="submit" disabled={isLoading}>
        {isLoading ? "Memproses..." : "Masuk"}
      </MyButton>
    </Form>
  );
}
