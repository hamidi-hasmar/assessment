"use client";

import { SessionStorage } from "@/services/getSecureWord/sessionStore";
import CryptoJS from "crypto-js";
import Cookies from "js-cookie";
import React, { useState } from "react";
import { IoInformationCircle } from "react-icons/io5";
import { useRouter } from "next/navigation";

function page() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [response, setResponse] = useState<SessionStorage>();
  const [jwtResponse, setJwtResponse] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState({
    username: "",
    password: "",
  });

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleNavigate = () => {
    setShowPassword(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setShowPassword(false);
    const result = await fetch("api/getSecureWord", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    const data = await result.json();

    if (!result.ok) {
      setError({
        ...error,
        username: data.error,
      });
    } else {
      setError({
        ...error,
        username: "",
      });
      setResponse(data);
    }
  };

  const handleSubmitPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    let hashedPassword = "";
    if (formData.password.length) {
      hashedPassword = CryptoJS.SHA256(formData.password).toString();
    } else {
      setError({
        ...error,
        password: "Password is required",
      });
      return;
    }
    const result = await fetch("api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: response?.username,
        hashedPassword,
        secureWord: response?.secureWord,
      }),
    });

    const data = await result.json();

    if (!result.ok) {
      setError({
        ...error,
        password: data.error,
      });
      setJwtResponse("");
    } else {
      setError({
        ...error,
        password: "",
      });
      setJwtResponse(data);
      Cookies.set("jwt", data.token);
      router.push("/mfa");
    }
  };

  return (
    <>
      <div className="flex justify-center items-center my-4">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col w-1/2 md:w-1/4 max-w-sm"
        >
          <label htmlFor="username" className="text-sm md:text-base lg:text-lg">
            Username
          </label>
          <input
            type="text"
            name="username"
            className="border border-gray-200 p-2 rounded-lg focus:outline-none"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e)}
          />
          {error.username ? (
            <p className="text-red-500">{error.username}</p>
          ) : null}
          <button
            type="submit"
            className="mt-4 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600"
          >
            Submit
          </button>
        </form>
      </div>

      <div className="flex justify-center items-center my-4">
        {response ? (
          <div className="flex flex-col w-1/2 md:w-1/4 max-w-sm">
            <div>
              <p className="text-sm md:text-base lg:text-lg">Secure word</p>
              <span className="text-gray-500 break-words text-sm md:text-base lg:text-lg">
                {response.secureWord}
              </span>
              <div className="flex my-4">
                <IoInformationCircle size={20} />
                <span className="italic">
                  The secure word will expire in 60 seconds.
                </span>
              </div>
            </div>
            <button
              className="mt-4 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600"
              onClick={handleNavigate}
            >
              Next
            </button>
          </div>
        ) : null}
      </div>

      {showPassword && (
        <div className="flex justify-center items-center my-4">
          <form
            onSubmit={handleSubmitPassword}
            className="flex flex-col w-1/2 md:w-1/4 max-w-sm"
          >
            <label
              htmlFor="username"
              className="text-sm md:text-base lg:text-lg"
            >
              Password
            </label>
            <input
              type="password"
              name="password"
              className="border border-gray-200 p-2 rounded-lg focus:outline-none"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e)}
            />
            {error.password ? (
              <p className="text-red-500">{error.password}</p>
            ) : null}
            <button
              type="submit"
              className="mt-4 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600"
            >
              Login
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default page;
