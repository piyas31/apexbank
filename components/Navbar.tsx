"use client";

import React, { useState } from "react";
import {
  User,
  ShieldAlert,
  Users,
  Landmark,
  ChevronDown,
  CheckCircle,
} from "lucide-react";
import { User as UserType } from "@/lib/types";

interface NavbarProps {
  user: UserType | null;
  allUsers: UserType[];
  onSwitchUser: (userId: string) => void;
  onLogout: () => void;
  currentView: string;
  setView: (view: string) => void;
  isRealDB: boolean;
}

export default function Navbar({
  user,
  allUsers,
  onSwitchUser,
  onLogout,
  currentView,
  setView,
  isRealDB,
}: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  if (!user) {
    return (
      <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#0A0A0A] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <div
            onClick={() => setView("landing")}
            className="flex cursor-pointer items-center space-x-2.5 hover:opacity-90"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-black shadow-md shadow-emerald-500/10">
              <div className="w-4 h-4 bg-black rounded-sm rotate-45"></div>
            </div>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                APEX
                <span className="text-emerald-500 underline underline-offset-4 decoration-emerald-500">
                  BANK
                </span>
              </h1>
              <div className="flex items-center space-x-1.5 -mt-0.5">
                <span className="text-[9px] font-mono tracking-wider uppercase text-white/40">
                  Fintech Portal
                </span>
                <span
                  className={`inline-block h-1.5 w-1.5 rounded-full ${isRealDB ? "bg-emerald-500 shadow-sm shadow-emerald-500/50" : "bg-amber-500 shadow-sm shadow-amber-500/50"}`}
                />
                {/* <span className="text-[8px] font-mono text-white/30">
                  {isRealDB ? 'NEON_DB: SYNCED' : 'LOCAL_FILE: SYNCED'}
                </span> */}
              </div>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            <button
              onClick={() => setView("landing")}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                currentView === "landing"
                  ? "bg-white/5 text-white border-b-2 border-emerald-500"
                  : "text-white/50 hover:text-white hover:bg-white/5"
              }`}
            >
              Home
            </button>
          </nav>

          {/* Guest Action Buttons */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setView("login")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                currentView === "login"
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : "text-white/70 hover:text-white hover:bg-white/5"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setView("register")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-black hover:bg-emerald-400 transition-all cursor-pointer ${
                currentView === "register" ? "ring-2 ring-emerald-500/20" : ""
              }`}
            >
              Open Account
            </button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#0A0A0A] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <div
          onClick={() => setView("landing")}
          className="flex cursor-pointer items-center space-x-2.5 hover:opacity-90"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-black shadow-md shadow-emerald-500/10">
            <div className="w-4 h-4 bg-black rounded-sm rotate-45"></div>
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
              APEX
              <span className="text-emerald-500 underline underline-offset-4 decoration-emerald-500">
                BANK
              </span>
            </h1>
            <div className="flex items-center space-x-1.5 -mt-0.5">
              <span className="text-[9px] font-mono tracking-wider uppercase text-white/40">
                Fintech Portal
              </span>
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${isRealDB ? "bg-emerald-500 shadow-sm shadow-emerald-500/50" : "bg-amber-500 shadow-sm shadow-amber-500/50"}`}
              />
              <span className="text-[8px] font-mono text-white/30">
                {isRealDB ? "NEON_DB: SYNCED" : "LOCAL_FILE: SYNCED"}
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center space-x-1">
          <button
            onClick={() => setView("landing")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentView === "landing"
                ? "bg-white/5 text-white border-b-2 border-emerald-500"
                : "text-white/50 hover:text-white hover:bg-white/5"
            }`}
          >
            Home
          </button>
          <button
            onClick={() => setView("dashboard")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentView === "dashboard"
                ? "bg-white/5 text-white border-b-2 border-emerald-500"
                : "text-white/50 hover:text-white hover:bg-white/5"
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setView("cards")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentView === "cards"
                ? "bg-white/5 text-white border-b-2 border-emerald-500"
                : "text-white/50 hover:text-white hover:bg-white/5"
            }`}
          >
            Visa Cards
          </button>
          <button
            onClick={() => setView("bills")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentView === "bills"
                ? "bg-white/5 text-white border-b-2 border-emerald-500"
                : "text-white/50 hover:text-white hover:bg-white/5"
            }`}
          >
            Bill Pay
          </button>
          <button
            onClick={() => setView("send")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentView === "send"
                ? "bg-white/5 text-white border-b-2 border-emerald-500"
                : "text-white/50 hover:text-white hover:bg-white/5"
            }`}
          >
            Transfer Money
          </button>
          <button
            onClick={() => setView("add")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentView === "add"
                ? "bg-white/5 text-white border-b-2 border-emerald-500"
                : "text-white/50 hover:text-white hover:bg-white/5"
            }`}
          >
            Add Funds
          </button>
          <button
            onClick={() => setView("deposit")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentView === "deposit"
                ? "bg-white/5 text-white border-b-2 border-emerald-500"
                : "text-white/50 hover:text-white hover:bg-white/5"
            }`}
          >
            Deposits
          </button>
          <button
            onClick={() => setView("loans")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              currentView === "loans"
                ? "bg-white/5 text-white border-b-2 border-emerald-500"
                : "text-white/50 hover:text-white hover:bg-white/5"
            }`}
          >
            Loans
          </button>
          {user.role === "admin" && (
            <button
              onClick={() => setView("admin")}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                currentView === "admin"
                  ? "bg-rose-950/20 text-rose-300 border-b-2 border-rose-500 shadow-sm"
                  : "text-rose-400/80 hover:text-rose-200 hover:bg-rose-950/10"
              }`}
            >
              <span className="flex items-center space-x-1">
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Admin Panel</span>
              </span>
            </button>
          )}
        </nav>

        {/* User Switcher Dropdown (Simulation Helper) */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center space-x-3 rounded-xl border border-white/10 bg-white/5 p-1.5 pr-3 text-left transition-colors hover:bg-white/10"
          >
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg text-white ${
                user.role === "admin"
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/20"
                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/20"
              }`}
            >
              <User className="h-4 w-4" />
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold leading-tight text-white">
                {user.name}
              </p>
              <p className="text-[10px] font-mono leading-none text-white/40">
                {user.role === "admin"
                  ? "Admin Mode"
                  : `Acc: ${user.accountNo}`}
              </p>
            </div>
            <ChevronDown className="h-4 w-4 text-white/40" />
          </button>

          {dropdownOpen && (
            <>
              <div
                onClick={() => setDropdownOpen(false)}
                className="fixed inset-0 z-30 h-screen w-screen"
              />
              <div className="absolute right-0 mt-2 w-64 origin-top-right rounded-xl border border-white/10 bg-[#0A0A0A] p-2 shadow-2xl focus:outline-none z-40 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-2 border-b border-white/5 mb-2">
                  <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-emerald-400">
                    {user.role === "admin" ? "Administrator" : "User Session"}
                  </p>
                  <p className="text-[10px] text-white/50 mt-1">
                    Logged in as{" "}
                    <span className="font-semibold text-white">
                      {user.name}
                    </span>
                  </p>
                  <p className="text-[9px] font-mono text-white/30 mt-0.5 truncate">
                    {user.email}
                  </p>
                  {user.role !== "admin" && (
                    <p className="text-[9px] font-mono text-emerald-500/70 mt-0.5">
                      Acc: {user.accountNo}
                    </p>
                  )}
                </div>

                <div className="pt-1">
                  <button
                    onClick={() => {
                      onLogout();
                      setDropdownOpen(false);
                    }}
                    className="flex w-full items-center justify-center rounded-lg px-2.5 py-2 text-center text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors border border-rose-500/10"
                  >
                    Sign Out Account
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
