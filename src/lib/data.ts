import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { todayISO } from "@/lib/format";
import type {
  Appointment,
  AppointmentFull,
  BusinessHour,
  Client,
  InspirationPhoto,
  Payment,
  PaymentFull,
  SalonSettings,
  Service,
} from "@/lib/types";

const APPOINTMENT_SELECT = "*, client:clients(*), service:services(*)";

function invalidateAll(qc: QueryClient) {
  qc.invalidateQueries({ queryKey: ["appointments"] });
  qc.invalidateQueries({ queryKey: ["clients"] });
  qc.invalidateQueries({ queryKey: ["payments"] });
  qc.invalidateQueries({ queryKey: ["stats"] });
}

function fail(error: unknown, fallback = "Erreur lors de l'enregistrement.") {
  const message = error instanceof Error ? error.message : fallback;
  toast.error(message || fallback);
}

/* ------------------------------- CLIENTS -------------------------------- */

export function useClients() {
  return useQuery({
    queryKey: ["clients"],
    queryFn: async (): Promise<Client[]> => {
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .order("full_name");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useClient(id: string) {
  return useQuery({
    queryKey: ["clients", id],
    queryFn: async (): Promise<Client | null> => {
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

export function useSaveClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<Client> & { full_name: string }) => {
      if (input.id) {
        const { id, ...rest } = input;
        const { data, error } = await supabase
          .from("clients")
          .update(rest)
          .eq("id", id)
          .select()
          .single();
        if (error) throw error;
        return data;
      }
      const { data, error } = await supabase
        .from("clients")
        .insert(input as never)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_d, vars) => {
      invalidateAll(qc);
      toast.success(vars.id ? "Cliente mise à jour." : "Cliente ajoutée avec succès.");
    },
    onError: (e) => fail(e),
  });
}

export function useDeleteClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("clients").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidateAll(qc);
      toast.success("Cliente supprimée.");
    },
    onError: (e) => fail(e, "Suppression impossible."),
  });
}

/* ------------------------------- SERVICES ------------------------------- */

export function useServices(onlyActive = false) {
  return useQuery({
    queryKey: ["services", onlyActive],
    queryFn: async (): Promise<Service[]> => {
      let q = supabase.from("services").select("*").order("name");
      if (onlyActive) q = q.eq("active", true);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useSaveService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<Service> & { name: string }) => {
      if (input.id) {
        const { id, ...rest } = input;
        const { error } = await supabase.from("services").update(rest).eq("id", id);
        if (error) throw error;
        return;
      }
      const { error } = await supabase.from("services").insert(input as never);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["services"] });
      toast.success("Service enregistré.");
    },
    onError: (e) => fail(e),
  });
}

export function useDeleteService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("services").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["services"] });
      toast.success("Service supprimé.");
    },
    onError: () =>
      toast.error(
        "Ce service est utilisé par des rendez-vous. Désactivez-le plutôt que de le supprimer.",
      ),
  });
}

/* ----------------------------- APPOINTMENTS ----------------------------- */

export function useAppointments(filters?: { from?: string; to?: string }) {
  return useQuery({
    queryKey: ["appointments", filters?.from ?? null, filters?.to ?? null],
    queryFn: async (): Promise<AppointmentFull[]> => {
      let q = supabase.from("appointments").select(APPOINTMENT_SELECT);
      if (filters?.from) q = q.gte("appointment_date", filters.from);
      if (filters?.to) q = q.lte("appointment_date", filters.to);
      const { data, error } = await q
        .order("appointment_date")
        .order("start_time");
      if (error) throw error;
      return (data ?? []) as AppointmentFull[];
    },
  });
}

export function useClientAppointments(clientId: string) {
  return useQuery({
    queryKey: ["appointments", "client", clientId],
    queryFn: async (): Promise<AppointmentFull[]> => {
      const { data, error } = await supabase
        .from("appointments")
        .select(APPOINTMENT_SELECT)
        .eq("client_id", clientId)
        .order("appointment_date", { ascending: false })
        .order("start_time", { ascending: false });
      if (error) throw error;
      return (data ?? []) as AppointmentFull[];
    },
    enabled: !!clientId,
  });
}

export function useAppointment(id: string) {
  return useQuery({
    queryKey: ["appointments", "one", id],
    queryFn: async (): Promise<AppointmentFull | null> => {
      const { data, error } = await supabase
        .from("appointments")
        .select(APPOINTMENT_SELECT)
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data as AppointmentFull | null;
    },
    enabled: !!id,
  });
}

export type AppointmentInput = {
  client_id: string;
  service_id: string | null;
  appointment_date: string;
  start_time: string;
  end_time: string;
  price: number;
  deposit: number;
  notes?: string | null;
  status?: Appointment["status"];
};

export async function hasConflict(
  input: Pick<AppointmentInput, "appointment_date" | "start_time" | "end_time">,
  ignoreId?: string,
) {
  let q = supabase
    .from("appointments")
    .select("id, start_time, end_time, status")
    .eq("appointment_date", input.appointment_date)
    .not("status", "in", "(annule,no_show)");
  if (ignoreId) q = q.neq("id", ignoreId);
  const { data } = await q;
  return (data ?? []).some(
    (a) => input.start_time < a.end_time && a.start_time < input.end_time,
  );
}

export function useCreateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: AppointmentInput) => {
      if (input.deposit > input.price)
        throw new Error("L'acompte ne peut pas dépasser le prix.");
      if (await hasConflict(input))
        throw new Error("Ce créneau chevauche un autre rendez-vous.");
      const { data, error } = await supabase
        .from("appointments")
        .insert(input as never)
        .select()
        .single();
      if (error) throw error;
      if (input.deposit > 0) {
        await supabase.from("payments").insert({
          appointment_id: data.id,
          client_id: input.client_id,
          amount: input.deposit,
          payment_type: "acompte",
          payment_date: input.appointment_date,
        } as never);
      }
      return data;
    },
    onSuccess: () => {
      invalidateAll(qc);
      toast.success("Rendez-vous créé avec succès.");
    },
    onError: (e) => fail(e, "Création impossible."),
  });
}

export function useUpdateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...rest }: Partial<Appointment> & { id: string }) => {
      if (
        rest.price != null &&
        rest.deposit != null &&
        Number(rest.deposit) > Number(rest.price)
      )
        throw new Error("L'acompte ne peut pas dépasser le prix.");
      const { error } = await supabase.from("appointments").update(rest).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidateAll(qc);
      toast.success("Rendez-vous mis à jour.");
    },
    onError: (e) => fail(e),
  });
}

/* ------------------------------- PAYMENTS ------------------------------- */

export function usePayments() {
  return useQuery({
    queryKey: ["payments"],
    queryFn: async (): Promise<PaymentFull[]> => {
      const { data, error } = await supabase
        .from("payments")
        .select("*, client:clients(*)")
        .order("payment_date", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as PaymentFull[];
    },
  });
}

export function useAddPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<Payment> & { amount: number }) => {
      const { error } = await supabase.from("payments").insert(input as never);
      if (error) throw error;
      if (input.appointment_id) {
        const { data: appt } = await supabase
          .from("appointments")
          .select("price, deposit")
          .eq("id", input.appointment_id)
          .maybeSingle();
        if (appt) {
          const next = Math.min(
            Number(appt.price),
            Number(appt.deposit) + Number(input.amount),
          );
          await supabase
            .from("appointments")
            .update({ deposit: next })
            .eq("id", input.appointment_id);
        }
      }
    },
    onSuccess: () => {
      invalidateAll(qc);
      toast.success("Paiement enregistré.");
    },
    onError: (e) => fail(e),
  });
}

/* ------------------------------- GALLERY -------------------------------- */

export function useInspirationPhotos() {
  return useQuery({
    queryKey: ["photos"],
    queryFn: async (): Promise<InspirationPhoto[]> => {
      const { data, error } = await supabase
        .from("inspiration_photos")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useAddPhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { title: string; category: string; path: string }) => {
      const { error } = await supabase.from("inspiration_photos").insert({
        title: input.title,
        category: input.category,
        image_url: input.path,
        storage_path: input.path,
      } as never);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["photos"] });
      toast.success("Photo ajoutée.");
    },
    onError: (e) => fail(e),
  });
}

export function useDeletePhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (photo: InspirationPhoto) => {
      const { error } = await supabase
        .from("inspiration_photos")
        .delete()
        .eq("id", photo.id);
      if (error) throw error;
      if (photo.storage_path)
        await supabase.storage.from("salon-photos").remove([photo.storage_path]);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["photos"] });
      toast.success("Photo supprimée.");
    },
    onError: (e) => fail(e),
  });
}

/* ------------------------------- SETTINGS ------------------------------- */

export function useSalonSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async (): Promise<SalonSettings | null> => {
      const { data, error } = await supabase
        .from("salon_settings")
        .select("*")
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useSaveSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<SalonSettings> & { id: string }) => {
      const { id, ...rest } = input;
      const { error } = await supabase.from("salon_settings").update(rest).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["settings"] });
      toast.success("Paramètres enregistrés.");
    },
    onError: (e) => fail(e),
  });
}

export function useBusinessHours() {
  return useQuery({
    queryKey: ["hours"],
    queryFn: async (): Promise<BusinessHour[]> => {
      const { data, error } = await supabase
        .from("business_hours")
        .select("*")
        .order("day_of_week");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useSaveHour() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Partial<BusinessHour> & { id: string }) => {
      const { id, ...rest } = input;
      const { error } = await supabase.from("business_hours").update(rest).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["hours"] });
      toast.success("Horaires mis à jour.");
    },
    onError: (e) => fail(e),
  });
}

/* ------------------------------ DASHBOARD ------------------------------- */

export function useDashboardStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const today = todayISO();
      const [clients, todays, payments, upcoming] = await Promise.all([
        supabase.from("clients").select("id, type"),
        supabase.from("appointments").select("id").eq("appointment_date", today),
        supabase.from("payments").select("amount, payment_date"),
        supabase
          .from("appointments")
          .select(APPOINTMENT_SELECT)
          .gte("appointment_date", today)
          .not("status", "in", "(annule,no_show,termine)")
          .order("appointment_date")
          .order("start_time")
          .limit(1),
      ]);

      const allClients = clients.data ?? [];
      const allPayments = payments.data ?? [];
      return {
        brides: allClients.filter((c) => c.type === "mariee").length,
        guests: allClients.filter((c) => c.type === "invitee").length,
        todayCount: (todays.data ?? []).length,
        deposits: allPayments.reduce((s, p) => s + Number(p.amount), 0),
        depositsToday: allPayments
          .filter((p) => p.payment_date === today)
          .reduce((s, p) => s + Number(p.amount), 0),
        next: ((upcoming.data ?? [])[0] ?? null) as AppointmentFull | null,
      };
    },
  });
}
