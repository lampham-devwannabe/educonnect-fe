import axios from '@/services/axios'
import type { Payment, PaymentListResponse } from '@/models/payment'
import type { PaginatedResponse } from '@/models/paging'

export async function createPayment(bookingId: number): Promise<Payment> {
  try {
    const response = await axios.post('/payments/create', { bookingId })
    if (response.data.code === 1000) {
      return response.data.result as Payment
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error creating payment:', error)
    throw error
  }
}
export async function cancelPayment(transactionId: string): Promise<boolean> {
  try {
    const response = await axios.post(`/payments/cancel/${transactionId}`)
    if (response.data.code === 1000) {
      return true
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error cancelling payment:', error)
    throw error
  }
}
export async function getPaymentsList(
  page: number = 0,
  size: number = 10,
  amount?: number,
  status?: 'PENDING' | 'PROCESSING' | 'PAID' | 'CANCELLED' | 'FAILED'
): Promise<PaginatedResponse<PaymentListResponse>> {
  try {
    let queryString = `/payments?page=${page}&size=${size}`
    if (amount) queryString += `&amount=${amount}`
    if (status) queryString += `&status=${status}`

    const response = await axios.get(queryString)
    if (response.data.code === 1000) {
      return response.data.result as PaginatedResponse<PaymentListResponse>
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching payment list:', error)
    throw error
  }
}
export async function getPaymentsDetails(
  transactionId: string
): Promise<Payment> {
  try {
    const response = await axios.get(`/payments/${transactionId}`)
    if (response.data.code === 1000) {
      return response.data.result as Payment
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching payment details:', error)
    throw error
  }
}
export async function verifyPayment(
  code?: string,
  id?: string,
  cancel?: string,
  status?: string,
  orderCode?: string
): Promise<Payment> {
  try {
    const customURL = new URLSearchParams()
    if (code !== undefined && code !== null) customURL.append('code', code)
    if (id !== undefined && id !== null) customURL.append('id', id)
    if (cancel !== undefined && cancel !== null)
      customURL.append('cancel', cancel)
    if (status !== undefined && status !== null)
      customURL.append('status', status)
    if (orderCode !== undefined && orderCode !== null)
      customURL.append('orderCode', orderCode)
    const response = await axios.post(
      `/payments/return?${customURL.toString()}`
    )

    if (response.data.code === 1000) {
      return response.data.result as Payment
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error verifying payment:', error)
    throw error
  }
}
export async function getPaymentCancel(orderCode: string): Promise<boolean> {
  try {
    const response = await axios.post(`/payments/cancel/${orderCode}`)
    if (response.data.code === 1000) {
      return true
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error cancelling payment:', error)
    throw error
  }
}
