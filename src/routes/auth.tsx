import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Connexion — Glam Room" },
      {
        name: "description",
        content: "Espace privé du salon Glam Room : connexion de la gérante.",
      },
      { property: "og:title", content: "Connexion — Glam Room" },
      {
        property: "og:description",
        content: "Espace privé du salon Glam Room : connexion de la gérante.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/", replace: true });
    });
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Bienvenue !");
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast.success("Compte créé. Votre salon est prêt.");
      }
      navigate({ to: "/", replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      toast.error(
        msg.includes("Invalid login")
          ? "Email ou mot de passe incorrect."
          : msg || "Connexion impossible.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function forgot() {
    if (!email) {
      toast.error("Entrez d'abord votre email.");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth`,
    });
    if (error) toast.error("Envoi impossible.");
    else toast.success("Email de réinitialisation envoyé.");
  }

  return (
    <div className="glam-gradient flex min-h-screen items-center justify-center px-4 py-10">
      <div className="surface-card w-full max-w-sm p-7">
        <div className="mb-7 text-center">
          <p className="brand-title text-base text-primary">Glam Room</p>
          <p className="mt-1 text-xs tracking-[0.2em] text-muted-foreground uppercase">
            Beauty &amp; Hair
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="salon@exemple.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Mot de passe</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
            {mode === "login" ? "Se connecter" : "Créer mon salon"}
          </Button>
        </form>

        <div className="mt-5 flex flex-col items-center gap-2 text-xs">
          <button type="button" onClick={forgot} className="text-muted-foreground underline">
            Mot de passe oublié ?
          </button>
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            className="text-primary"
          >
            {mode === "login"
              ? "Pas encore de compte ? Créer un compte"
              : "J'ai déjà un compte"}
          </button>
        </div>
      </div>
    </div>
  );
}
