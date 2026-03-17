export interface Payment {
  checkoutUrl: string
  transactionId: string
  paymentLinkId: string
  amount: number
  status: 'PENDING' | 'PROCESSING' | 'PAID' | 'CANCELLED' | 'FAILED'
}
export interface PaymentListResponse {
  id: number
  transactionId: string
  amount: number
  status: 'PENDING' | 'PROCESSING' | 'PAID' | 'CANCELLED' | 'FAILED'
  paymentDate: string
  bookingId: number
}
