export type { HealthPackage, Appointment } from "@shared/types"
export type { Appointment as AppointmentType } from "@shared/types"

export interface CreateAppointmentRequest {
  packageId: number
  appointmentDate: string
  timeSlot: string
  hospital: string
  address: string
  notes?: string
}
