// Notification types
export type NotificationType = 'EMAIL' | 'WHATSAPP' | 'PUSH'

// Target roles for notifications
export type NotificationTargetRole = 'ADMIN' | 'COURIER' | 'BUSINESS' | 'ALL'

export interface EmailNotification {
  to: string
  subject: string
  body: string
  html?: string
}

export interface WhatsAppNotification {
  to: string
  message: string
}

export interface PushNotification {
  userId: string
  title: string
  body: string
  data?: Record<string, string>
}

/**
 * Send notification to ALL admins
 */
export async function notifyAdmins(
  title: string,
  body: string,
  type: string = 'SYSTEM',
  data?: Record<string, any>
): Promise<void> {
  const { prisma } = await import('@/lib/prisma')
  
  try {
    const admins = await prisma.user.findMany({
      where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } }
    })

    if (admins.length > 0) {
      await Promise.all(
        admins.map(admin =>
          prisma.pushNotification.create({
            data: {
              userId: admin.id,
              title,
              body,
              type,
              role: 'ADMIN',
              data: data ? JSON.stringify(data) : null
            }
          })
        )
      )
    }
  } catch (error) {
    console.error('Failed to send admin notification:', error)
  }
}

/**
 * Send notification to a specific courier
 */
export async function notifyCourier(
  courierUserId: number,
  title: string,
  body: string,
  type: string = 'SYSTEM',
  data?: Record<string, any>
): Promise<void> {
  const { prisma } = await import('@/lib/prisma')
  
  try {
    await prisma.pushNotification.create({
      data: {
        userId: courierUserId,
        title,
        body,
        type,
        role: 'COURIER',
        data: data ? JSON.stringify(data) : null
      }
    })
  } catch (error) {
    console.error('Failed to send courier notification:', error)
  }
}

/**
 * Send notification to a specific business/user
 */
export async function notifyUser(
  userId: number,
  title: string,
  body: string,
  type: string = 'SYSTEM',
  role: NotificationTargetRole = 'BUSINESS',
  data?: Record<string, any>
): Promise<void> {
  const { prisma } = await import('@/lib/prisma')
  
  try {
    await prisma.pushNotification.create({
      data: {
        userId,
        title,
        body,
        type,
        role,
        data: data ? JSON.stringify(data) : null
      }
    })
  } catch (error) {
    console.error('Failed to send user notification:', error)
  }
}

// Email service (using console for development, can be replaced with SendGrid, AWS SES, etc.)
export async function sendEmail(notification: EmailNotification): Promise<{ success: boolean; messageId?: string; error?: string }> {
  // In development, log to console
  if (process.env.NODE_ENV !== 'production') {
    console.log('📧 Email sent:', {
      to: notification.to,
      subject: notification.subject,
      body: notification.body.substring(0, 100) + '...',
    })
    return { success: true, messageId: `dev-${Date.now()}` }
  }

  // Production: Use actual email service
  // Example with SendGrid:
  // const sgMail = require('@sendgrid/mail')
  // sgMail.setApiKey(process.env.SENDGRID_API_KEY)
  // try {
  //   await sgMail.send(notification)
  //   return { success: true }
  // } catch (error) {
  //   return { success: false, error: error.message }
  // }

  // Placeholder for production
  return { success: true, messageId: `placeholder-${Date.now()}` }
}

// WhatsApp service (using console for development, can be replaced with Twilio, etc.)
export async function sendWhatsApp(notification: WhatsAppNotification): Promise<{ success: boolean; messageId?: string; error?: string }> {
  // In development, log to console
  if (process.env.NODE_ENV !== 'production') {
    console.log('📱 WhatsApp sent:', {
      to: notification.to,
      message: notification.message,
    })
    return { success: true, messageId: `dev-${Date.now()}` }
  }

  // Production: Use actual WhatsApp service (Twilio, etc.)
  // Example with Twilio:
  // const twilio = require('twilio')
  // const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  // try {
  //   const message = await client.messages.create({
  //     body: notification.message,
  //     from: process.env.TWILIO_PHONE_NUMBER,
  //     to: notification.to,
  //   })
  //   return { success: true, messageId: message.sid }
  // } catch (error) {
  //   return { success: false, error: error.message }
  // }

  return { success: true, messageId: `placeholder-${Date.now()}` }
}

// Push notification service
export async function sendPushNotification(notification: PushNotification): Promise<{ success: boolean; error?: string }> {
  // In development, log to console
  if (process.env.NODE_ENV !== 'production') {
    console.log('🔔 Push notification sent:', {
      userId: notification.userId,
      title: notification.title,
      body: notification.body,
    })
    return { success: true }
  }

  // Production: Use actual push notification service (Firebase Cloud Messaging, OneSignal, etc.)
  return { success: true }
}

// Helper functions for common notifications
export async function notifyDeliveryStatus(
  receiverPhone: string,
  receiverEmail: string,
  trackingCode: string,
  status: string
): Promise<void> {
  const statusMessages: Record<string, string> = {
    TERKIRIM: `Paket ${trackingCode} telah sampai!`,
    GAGAL: `Paket ${trackingCode} gagal dikirim.`,
    DALAM_PERJALANAN: `Paket ${trackingCode} sedang dalam perjalanan.`,
    DITUGASKAN: `Paket ${trackingCode} telah ditugaskan ke kurir.`,
  }

  const message = statusMessages[status] || `Status paket ${trackingCode} berubah menjadi ${status}`

  // Send WhatsApp notification
  if (receiverPhone) {
    await sendWhatsApp({
      to: receiverPhone,
      message,
    })
  }

  // Send email notification
  if (receiverEmail) {
    await sendEmail({
      to: receiverEmail,
      subject: `Update Status Pengiriman ${trackingCode}`,
      body: message,
      html: `<p>${message}</p><p>Lihat detail pengiriman di aplikasi Kirim Cepat.</p>`,
    })
  }
}

export async function notifyCourierAssigned(
  courierPhone: string,
  courierEmail: string,
  trackingCode: string,
  pickupAddress: string
): Promise<void> {
  const message = `Anda mendapat pengiriman baru! Kode: ${trackingCode}. Ambil di: ${pickupAddress}`

  if (courierPhone) {
    await sendWhatsApp({
      to: courierPhone,
      message,
    })
  }

  if (courierEmail) {
    await sendEmail({
      to: courierEmail,
      subject: `Pengiriman Baru - ${trackingCode}`,
      body: message,
    })
  }
}
