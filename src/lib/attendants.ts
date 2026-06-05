import sarah from "@/assets/attendants/sarah.jpg";
import mia from "@/assets/attendants/mia.jpg";
import juliana from "@/assets/attendants/juliana.jpg";
import sophia from "@/assets/attendants/sophia.jpg";
import yala from "@/assets/attendants/yala.jpg";
import beatriz from "@/assets/attendants/beatriz.jpg";
import helena from "@/assets/attendants/helena.jpg";
import rafaela from "@/assets/attendants/rafaela.jpg";

export type Attendant = { name: string; photo: string };

export const ATTENDANTS: Attendant[] = [
  { name: "Sarah", photo: sarah },
  { name: "Mia", photo: mia },
  { name: "Juliana", photo: juliana },
  { name: "Sophia", photo: sophia },
  { name: "Yala", photo: yala },
  { name: "Beatriz", photo: beatriz },
  { name: "Helena", photo: helena },
  { name: "Rafaela", photo: rafaela },
];

export function pickAttendant(): Attendant {
  return ATTENDANTS[Math.floor(Math.random() * ATTENDANTS.length)];
}

export function getAttendantByName(name: string | null | undefined): Attendant {
  if (!name) return ATTENDANTS[0];
  return ATTENDANTS.find((a) => a.name.toLowerCase() === name.toLowerCase()) ?? ATTENDANTS[0];
}