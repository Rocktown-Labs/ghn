import { Button } from "@ghn/ui/components/button";
import { Input } from "@ghn/ui/components/input";
import { Label } from "@ghn/ui/components/label";
import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { Mail, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import z from "zod";

import { authClient } from "@/lib/auth-client";

import { SUPPORT_EMAIL } from "../lib/site";
import Loader from "./loader";

export default function SignUpForm({
  onSwitchToSignIn,
}: {
  onSwitchToSignIn: () => void;
}) {
  const navigate = useNavigate({
    from: "/",
  });
  const { isPending } = authClient.useSession();

  const form = useForm({
    defaultValues: {
      email: "",
      name: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      await authClient.signUp.email(
        {
          email: value.email,
          name: value.name,
          password: value.password,
        },
        {
          onError: (error) => {
            toast.error(error.error.message || error.error.statusText);
          },
          onSuccess: () => {
            navigate({
              to: "/dashboard",
            });
            toast.success("Account created successfully!");
          },
        }
      );
    },
    validators: {
      onSubmit: z.object({
        email: z.string().email("Invalid email address"),
        name: z.string().min(2, "Name must be at least 2 characters"),
        password: z.string().min(8, "Password must be at least 8 characters"),
      }),
    },
  });

  if (isPending) {
    return <Loader />;
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-6 select-none relative overflow-hidden">
      {/* Background Neon Gradients */}
      <div className="absolute top-1/4 left-1/4 h-[400px] w-[400px] rounded-full bg-emerald-500/10 blur-[120px] -z-10" />
      <div className="absolute bottom-1/4 right-1/4 h-[350px] w-[350px] rounded-full bg-rose-500/5 blur-[100px] -z-10" />

      {/* Main Container Split Layout */}
      <div className="w-full max-w-4xl bg-neutral-900/40 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row relative">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-white/0 via-white/10 to-white/0" />

        <div className="w-full md:w-1/2 bg-neutral-900/50 p-8 md:p-12 border-b md:border-b-0 md:border-r border-neutral-800 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <img
              src="/images/ghn-logo.png"
              alt="Glowing House Numbers"
              width={415}
              height={154}
              className="h-10 w-auto"
            />

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-white">
                Create your account
              </h2>
              <p className="text-xs text-neutral-400 leading-relaxed font-semibold">
                An account saves your email for checkout and gives you a simple
                account page.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0 h-6 w-6 flex items-center justify-center">
                <Mail className="h-3.5 w-3.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Order emails</h4>
                <p className="text-[10px] text-neutral-400 font-medium mt-0.5">
                  We email you when payment is received, when printing starts,
                  and when your shipping label is created with tracking.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="p-1 rounded-lg bg-blue-500/10 text-blue-400 shrink-0 h-6 w-6 flex items-center justify-center">
                <UserRound className="h-3.5 w-3.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">
                  Faster checkout
                </h4>
                <p className="text-[10px] text-neutral-400 font-medium mt-0.5">
                  Your account email fills in at checkout, so there is one less
                  thing to type.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="p-1 rounded-lg bg-rose-500/10 text-rose-400 shrink-0 h-6 w-6 flex items-center justify-center">
                <ShieldCheck className="h-3.5 w-3.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">
                  Secure payments
                </h4>
                <p className="text-[10px] text-neutral-400 font-medium mt-0.5">
                  Payments run through Stripe. We never see or store your card
                  number.
                </p>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-neutral-500 font-medium">
            Questions about an order? Email{" "}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="text-neutral-300 underline underline-offset-2 hover:text-white"
            >
              {SUPPORT_EMAIL}
            </a>
            .
          </p>
        </div>

        {/* Right Side: Account Sign Up Form */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
          <div className="mb-6">
            <h3 className="text-xl font-black text-white">Create Account</h3>
            <p className="text-xs text-neutral-400 font-semibold mt-1">
              Get started in seconds.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              form.handleSubmit();
            }}
            className="space-y-5"
          >
            {/* Name */}
            <div>
              <form.Field name="name">
                {(field) => (
                  <div className="space-y-1.5">
                    <Label
                      htmlFor={field.name}
                      className="text-[10px] uppercase tracking-widest font-black text-neutral-400"
                    >
                      Name
                    </Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      placeholder="Alex Rivera"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className="bg-neutral-950 border-neutral-800 rounded-xl text-white placeholder-neutral-700 text-sm font-medium"
                    />
                    {field.state.meta.errors.map((error) => (
                      <p
                        key={error?.message}
                        className="text-xs text-rose-500 font-bold mt-1"
                      >
                        {error?.message}
                      </p>
                    ))}
                  </div>
                )}
              </form.Field>
            </div>

            {/* Email */}
            <div>
              <form.Field name="email">
                {(field) => (
                  <div className="space-y-1.5">
                    <Label
                      htmlFor={field.name}
                      className="text-[10px] uppercase tracking-widest font-black text-neutral-400"
                    >
                      Email Address
                    </Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="email"
                      placeholder="you@example.com"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className="bg-neutral-950 border-neutral-800 rounded-xl text-white placeholder-neutral-700 text-sm font-medium"
                    />
                    {field.state.meta.errors.map((error) => (
                      <p
                        key={error?.message}
                        className="text-xs text-rose-500 font-bold mt-1"
                      >
                        {error?.message}
                      </p>
                    ))}
                  </div>
                )}
              </form.Field>
            </div>

            {/* Password */}
            <div>
              <form.Field name="password">
                {(field) => (
                  <div className="space-y-1.5">
                    <Label
                      htmlFor={field.name}
                      className="text-[10px] uppercase tracking-widest font-black text-neutral-400"
                    >
                      Password
                    </Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      placeholder="••••••••"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className="bg-neutral-950 border-neutral-800 rounded-xl text-white placeholder-neutral-700 text-sm font-medium"
                    />
                    {field.state.meta.errors.map((error) => (
                      <p
                        key={error?.message}
                        className="text-xs text-rose-500 font-bold mt-1"
                      >
                        {error?.message}
                      </p>
                    ))}
                  </div>
                )}
              </form.Field>
            </div>

            <form.Subscribe
              selector={(state) => ({
                canSubmit: state.canSubmit,
                isSubmitting: state.isSubmitting,
              })}
            >
              {({ canSubmit, isSubmitting }) => (
                <Button
                  type="submit"
                  className="w-full rounded-xl bg-white hover:bg-neutral-200 text-black font-black uppercase tracking-widest text-xs py-3.5 transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)] active:scale-[0.98]"
                  disabled={!canSubmit || isSubmitting}
                >
                  {isSubmitting ? "Creating Account..." : "Create Account"}
                </Button>
              )}
            </form.Subscribe>
          </form>

          <div className="mt-6 text-center border-t border-neutral-800/60 pt-4">
            <span className="text-xs text-neutral-500 font-semibold">
              Already have an account?{" "}
            </span>
            <Button
              variant="link"
              onClick={onSwitchToSignIn}
              className="text-white hover:text-neutral-300 font-bold text-xs p-0 h-auto"
            >
              Sign In
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
