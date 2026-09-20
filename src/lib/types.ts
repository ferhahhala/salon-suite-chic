import type { Database } from "@/integrations/supabase/types";

export type ClientType = Database["public"]["Enums"]["client_type"];
export type AppointmentStatus = Database["public"]["Enums"]["appointment_status"];
export type PaymentType = Database["public"]["Enums"]["payment_type"];

export type Client = Database["public"]["Tables"]["clients"]["Row"];
export type Service = Database["public"]["Tables"]["services"]["Row"];
export type Appointment = Database["public"]["Tables"]["appointments"]["Row"];
export type Payment = Database["public"]["Tables"]["payments"]["Row"];
export type InspirationPhoto = Database["public"]["Tables"]["inspiration_photos"]["Row"];
export type SalonSettings = Database["public"]["Tables"]["salon_settings"]["Row"];
export type BusinessHour = Database["public"]["Tables"]["business_hours"]["Row"];

export type AppointmentFull = Appointment & {
  client: Client | null;
  service: Service | null;
};

export type PaymentFull = Payment & {
  client: Client | null;
};

export const CLIENT_TYPE_LABEL: Record<ClientType, string> = {
  mariee: "Mariée",
  invitee: "Invitée",
};

export const STATUS_LABEL: Record<AppointmentStatus, string> = {
  en_attente: "En attente",
  confirme: "Confirmé",
  en_cours: "En cours",
  termine: "Terminé",
  annule: "Annulé",
  no_show: "No-show",
};

export const PAYMENT_TYPE_LABEL: Record<PaymentType, string> = {
  acompte: "Acompte",
  paiement_complet: "Paiement complet",
};

export const PHOTO_CATEGORIES = [
  { value: "chignons", label: "Chignons" },
  { value: "voiles", label: "Voiles" },
  { value: "accessoires", label: "Accessoires" },
  { value: "autres", label: "Autres" },
] as const;
