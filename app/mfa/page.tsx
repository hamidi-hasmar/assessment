"use client";

import React, { useEffect, useState } from "react";
import jwt from "jsonwebtoken";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

function page() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    code: "",
  });
  const [error, setError] = useState({
    username: "",
    code: "",
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = await fetch("api/verifyMfa", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
      credentials: "include",
    });

    const data = await result.json();

    if (!result.ok) {
      setError({
        ...error,
        code: data.error,
      });
    } else {
      setError({
        ...error,
        code: "",
      });
      alert("Login Successfull");
      window.location.href = "/dashboard";
    }
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  useEffect(() => {
    const token = Cookies.get("jwt");
    if (token) {
      const decoded = jwt.decode(token) as {
        username: string;
        exp: number;
        iat: number;
      } | null;
      if (decoded) {
        setFormData({
          ...formData,
          username: decoded.username,
        });
        console.log("username: ", decoded.username);
      }
    }
  }, []);

  return (
    <div className="flex justify-center items-center my-4">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col w-1/2 md:w-1/4 max-w-sm"
      >
        <label htmlFor="username" className="text-sm md:text-base lg:text-lg">
          Please enter 6-digit code
        </label>
        <input
          type="text"
          name="code"
          className="border border-gray-200 p-2 rounded-lg focus:outline-none"
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e)}
        />
        {error.code ? <p className="text-red-500">{error.code}</p> : null}
        <button
          type="submit"
          className="mt-4 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600"
        >
          Submit
        </button>
      </form>
    </div>
  );
}

export default page;
