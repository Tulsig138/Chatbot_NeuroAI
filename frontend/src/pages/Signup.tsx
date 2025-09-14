import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";

import bot2 from "/page-photos/robot-2.png";
import PageImage from "../components/auth/PageImage";
import FormLabel from "../components/auth/FormLabel";
import Button from "../components/shared/Button";

import styles from "./AuthForm.module.css";
import { useAuth } from "../context/context";

// axios setup
axios.defaults.baseURL = "http://localhost:5000/api";
axios.defaults.withCredentials = true;

const Signup = () => {
  const [buttonName, setButtonName] = useState("Sign Up");
  const navigate = useNavigate();
  const auth = useAuth();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirm-password") as string;

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setButtonName("Loading...");
      toast.loading("Signing up ..", { id: "signup" });
      await auth?.signup(name, email, password);
      setButtonName("Sign Up");
      toast.success("Account created and logged in", { id: "signup" });
      navigate("/chat"); // ✅ go straight to chat
    } catch (error: any) {
      setButtonName("Sign Up");
      toast.error(error.response?.data?.cause || error.message, {
        id: "signup",
      });
      console.error("Signup error:", error);
    }
  };

  return (
    <div className={styles.parent}>
      <div>
        <PageImage
          src={bot2}
          alt="signup chat bot image"
          className={styles.image}
        />
      </div>
      <div>
        <h2>Create New Account</h2>
        <form className={styles.form} onSubmit={handleSubmit}>
          <FormLabel
            className={styles.auth_label}
            htmlFor="name"
            id="name"
            name="name"
            type="text"
            required
            maxLength={25}
            minLength={2}
            label="Your Name"
            onChange={() => {}}
            inputPH="John Doe"
          />

          <FormLabel
            className={styles.auth_label}
            htmlFor="email"
            id="email"
            name="email"
            type="text"
            required
            maxLength={40}
            minLength={5}
            label="E-Mail"
            onChange={() => {}}
            inputPH="name@example.com"
          />

          <FormLabel
            className={styles.auth_label}
            htmlFor="password"
            name="password"
            id="password"
            type="password"
            required
            maxLength={16}
            minLength={8}
            label="Password"
            onChange={() => {}}
            inputPH="Password"
          />

          <FormLabel
            className={styles.auth_label}
            htmlFor="confirm-password"
            id="confirm-password"
            name="confirm-password"
            type="password"
            required
            maxLength={16}
            minLength={8}
            label="Confirm Password"
            onChange={() => {}}
            inputPH="Confirm Password"
          />

          <Button
            buttonLabel={buttonName}
            type="submit"
            className={styles.button}
          />
        </form>
        <p>
          Already have an account? <Link to="/login">Login</Link> now
        </p>
      </div>
    </div>
  );
};

export default Signup;
