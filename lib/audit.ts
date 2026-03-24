import { prisma } from '@/lib/prisma'

/**
 * Audit Log Actions for Courier Activities
 */
export const COURIER_ACTIONS = {
  // Authentication
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  LOGIN_FAILED: 'LOGIN_FAILED',
  
  // Jobs
  JOB_ACCEPTED: 'JOB_ACCEPTED',
  JOB_COMPLETED: 'JOB_COMPLETED',
  JOB_REJECTED: 'JOB_REJECTED',
  JOB_STARTED: 'JOB_STARTED',
  
  // Profile & Vehicle
  PROFILE_UPDATED: 'PROFILE_UPDATED',
  VEHICLE_UPDATED: 'VEHICLE_UPDATED',
  BANK_ACCOUNT_UPDATED: 'BANK_ACCOUNT_UPDATED',
  PROFILE_PHOTO_UPDATED: 'PROFILE_PHOTO_UPDATED',
  
  // Status
  STATUS_ONLINE: 'STATUS_ONLINE',
  STATUS_OFFLINE: 'STATUS_OFFLINE',
  STATUS_BUSY: 'STATUS_BUSY',
  
  // Location
  LOCATION_UPDATED: 'LOCATION_UPDATED',
  
  // Settings
  SETTINGS_UPDATED: 'SETTINGS_UPDATED',
  NOTIFICATION_SETTINGS_UPDATED: 'NOTIFICATION_SETTINGS_UPDATED',
  
  // Other
  PROFILE_CREATED: 'PROFILE_CREATED',
  VERIFICATION_REQUESTED: 'VERIFICATION_REQUESTED',
} as const

/**
 * Entity types for audit logs
 */
export const AUDIT_ENTITIES = {
  USER: 'User',
  COURIER: 'Courier',
  DELIVERY: 'Delivery',
  PROFILE: 'Profile',
  VEHICLE: 'Vehicle',
  BANK_ACCOUNT: 'BankAccount',
  SETTINGS: 'Settings',
  LOCATION: 'Location',
  JOB: 'Job',
  // Admin entities
  CUSTOMER: 'Customer',
  CONFIG: 'Config',
  BACKUP: 'Backup',
  ISSUE: 'Issue',
  RATING: 'Rating',
} as const

/**
 * Admin-specific audit actions
 */
export const ADMIN_ACTIONS = {
  // Authentication
  ADMIN_LOGIN: 'ADMIN_LOGIN',
  ADMIN_LOGOUT: 'ADMIN_LOGOUT',
  ADMIN_LOGIN_FAILED: 'ADMIN_LOGIN_FAILED',
  
  // Customer
  CUSTOMER_CREATE: 'CUSTOMER_CREATE',
  CUSTOMER_UPDATE: 'CUSTOMER_UPDATE',
  CUSTOMER_DELETE: 'CUSTOMER_DELETE',
  
  // Profile
  PROFILE_UPDATE: 'PROFILE_UPDATE',
  PROFILE_PHOTO_UPDATE: 'PROFILE_PHOTO_UPDATE',
  PASSWORD_CHANGE: 'PASSWORD_CHANGE',
  
  // Issues
  ISSUE_CREATE: 'ISSUE_CREATE',
  ISSUE_UPDATE: 'ISSUE_UPDATE',
  ISSUE_RESOLVE: 'ISSUE_RESOLVE',
  ISSUE_REJECT: 'ISSUE_REJECT',
  
  // Config
  CONFIG_UPDATE: 'CONFIG_UPDATE',
  
  // Backup
  BACKUP_CREATE: 'BACKUP_CREATE',
  BACKUP_RESTORE: 'BACKUP_RESTORE',
  
  // Rating
  RATING_CREATE: 'RATING_CREATE',
  RATING_VIEW: 'RATING_VIEW',
  
  // Courier
  COURIER_VERIFY: 'COURIER_VERIFY',
  COURIER_REJECT: 'COURIER_REJECT',
} as const

export type CourierAction = typeof COURIER_ACTIONS[keyof typeof COURIER_ACTIONS]
export type AuditEntity = typeof AUDIT_ENTITIES[keyof typeof AUDIT_ENTITIES]

/**
 * Create an audit log entry
 * @param userId - The ID of the user performing the action
 * @param action - The action being performed
 * @param entity - The entity type being modified
 * @param entityId - The ID of the entity (optional)
 * @param details - Additional details about the action (optional)
 */
export async function createAuditLog(
  userId: number,
  action: CourierAction,
  entity: AuditEntity,
  entityId?: number,
  details?: string
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        details,
      },
    })
  } catch (error) {
    // Log error but don't throw - audit logging should not break main functionality
    console.error('Failed to create audit log:', error)
  }
}

/**
 * Create an audit log entry for courier-specific actions
 * This function extracts courier ID from user and logs appropriately
 */
export async function createCourierAuditLog(
  userId: number,
  action: CourierAction,
  entity: AuditEntity,
  entityId?: number,
  details?: string
): Promise<void> {
  try {
    // Get courier info if user is a courier
    const courier = await prisma.courier.findUnique({
      where: { userId },
    })
    
    const detailMessage = details || `${action} on ${entity}${entityId ? ` #${entityId}` : ''}`
    
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        details: detailMessage,
      },
    })
  } catch (error) {
    console.error('Failed to create courier audit log:', error)
  }
}

/**
 * Helper to log login events
 */
export async function logCourierLogin(
  userId: number,
  email: string,
  success: boolean
): Promise<void> {
  await createAuditLog(
    userId,
    success ? COURIER_ACTIONS.LOGIN : COURIER_ACTIONS.LOGIN_FAILED,
    AUDIT_ENTITIES.USER,
    userId,
    `Login ${success ? 'successful' : 'failed'} for ${email}`
  )
}

/**
 * Helper to log logout events
 */
export async function logCourierLogout(
  userId: number,
  email: string
): Promise<void> {
  await createAuditLog(
    userId,
    COURIER_ACTIONS.LOGOUT,
    AUDIT_ENTITIES.USER,
    userId,
    `Logout for ${email}`
  )
}

/**
 * Helper to log job acceptance
 */
export async function logJobAccepted(
  userId: number,
  jobId: number,
  trackingCode: string
): Promise<void> {
  await createAuditLog(
    userId,
    COURIER_ACTIONS.JOB_ACCEPTED,
    AUDIT_ENTITIES.DELIVERY,
    jobId,
    `Accepted job: ${trackingCode}`
  )
}

/**
 * Helper to log job completion
 */
export async function logJobCompleted(
  userId: number,
  jobId: number,
  trackingCode: string
): Promise<void> {
  await createAuditLog(
    userId,
    COURIER_ACTIONS.JOB_COMPLETED,
    AUDIT_ENTITIES.DELIVERY,
    jobId,
    `Completed job: ${trackingCode}`
  )
}

/**
 * Helper to log vehicle update
 */
export async function logVehicleUpdate(
  userId: number,
  licensePlate?: string
): Promise<void> {
  await createAuditLog(
    userId,
    COURIER_ACTIONS.VEHICLE_UPDATED,
    AUDIT_ENTITIES.VEHICLE,
    undefined,
    licensePlate ? `Updated vehicle: ${licensePlate}` : 'Updated vehicle information'
  )
}

/**
 * Helper to log bank account update
 */
export async function logBankAccountUpdate(
  userId: number,
  bankName?: string
): Promise<void> {
  await createAuditLog(
    userId,
    COURIER_ACTIONS.BANK_ACCOUNT_UPDATED,
    AUDIT_ENTITIES.BANK_ACCOUNT,
    undefined,
    bankName ? `Updated bank account: ${bankName}` : 'Updated bank account information'
  )
}

/**
 * Helper to log status change
 */
export async function logStatusChange(
  userId: number,
  status: 'online' | 'offline' | 'busy'
): Promise<void> {
  const action = status === 'online' 
    ? COURIER_ACTIONS.STATUS_ONLINE 
    : status === 'busy' 
      ? COURIER_ACTIONS.STATUS_BUSY 
      : COURIER_ACTIONS.STATUS_OFFLINE
      
  await createAuditLog(
    userId,
    action,
    AUDIT_ENTITIES.COURIER,
    undefined,
    `Status changed to: ${status}`
  )
}

/**
 * Helper to log profile update
 */
export async function logProfileUpdate(
  userId: number,
  field: string
): Promise<void> {
  await createAuditLog(
    userId,
    COURIER_ACTIONS.PROFILE_UPDATED,
    AUDIT_ENTITIES.PROFILE,
    undefined,
    `Updated profile: ${field}`
  )
}

/**
 * Helper to log settings update
 */
export async function logSettingsUpdate(
  userId: number,
  setting: string
): Promise<void> {
  await createAuditLog(
    userId,
    COURIER_ACTIONS.SETTINGS_UPDATED,
    AUDIT_ENTITIES.SETTINGS,
    undefined,
    `Updated settings: ${setting}`
  )
}

// ============================================
// ADMIN AUDIT LOG HELPERS
// ============================================

export type AdminAction = typeof ADMIN_ACTIONS[keyof typeof ADMIN_ACTIONS]
export type AdminEntity = typeof AUDIT_ENTITIES[keyof typeof AUDIT_ENTITIES]

/**
 * Create an audit log entry for admin actions
 */
export async function createAdminAuditLog(
  userId: number,
  action: AdminAction,
  entity: AdminEntity,
  entityId?: number,
  details?: string
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        details,
      },
    })
  } catch (error) {
    console.error('Failed to create admin audit log:', error)
  }
}

/**
 * Log admin login
 */
export async function logAdminLogin(
  userId: number,
  email: string,
  success: boolean
): Promise<void> {
  await createAdminAuditLog(
    userId,
    success ? ADMIN_ACTIONS.ADMIN_LOGIN : ADMIN_ACTIONS.ADMIN_LOGIN_FAILED,
    AUDIT_ENTITIES.USER,
    userId,
    `Admin login ${success ? 'successful' : 'failed'} for ${email}`
  )
}

/**
 * Log admin logout
 */
export async function logAdminLogout(
  userId: number,
  email: string
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.ADMIN_LOGOUT,
    AUDIT_ENTITIES.USER,
    userId,
    `Admin logout for ${email}`
  )
}

/**
 * Log customer create
 */
export async function logCustomerCreate(
  userId: number,
  customerId: number,
  customerName: string
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.CUSTOMER_CREATE,
    AUDIT_ENTITIES.CUSTOMER,
    customerId,
    `Created customer: ${customerName}`
  )
}

/**
 * Log customer update
 */
export async function logCustomerUpdate(
  userId: number,
  customerId: number,
  customerName: string,
  field?: string
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.CUSTOMER_UPDATE,
    AUDIT_ENTITIES.CUSTOMER,
    customerId,
    field ? `Updated customer ${customerName}: ${field}` : `Updated customer: ${customerName}`
  )
}

/**
 * Log customer delete
 */
export async function logCustomerDelete(
  userId: number,
  customerName: string
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.CUSTOMER_DELETE,
    AUDIT_ENTITIES.CUSTOMER,
    undefined,
    `Deleted customer: ${customerName}`
  )
}

/**
 * Log profile update
 */
export async function logAdminProfileUpdate(
  userId: number,
  field: string
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.PROFILE_UPDATE,
    AUDIT_ENTITIES.PROFILE,
    userId,
    `Updated profile: ${field}`
  )
}

/**
 * Log profile photo update
 */
export async function logAdminProfilePhotoUpdate(
  userId: number,
  type: 'profile' | 'cover'
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.PROFILE_PHOTO_UPDATE,
    AUDIT_ENTITIES.PROFILE,
    userId,
    `Updated ${type} photo`
  )
}

/**
 * Log password change
 */
export async function logPasswordChange(
  userId: number
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.PASSWORD_CHANGE,
    AUDIT_ENTITIES.USER,
    userId,
    'Password changed'
  )
}

/**
 * Log issue create
 */
export async function logIssueCreate(
  userId: number,
  issueId: number,
  issueType: string
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.ISSUE_CREATE,
    AUDIT_ENTITIES.ISSUE,
    issueId,
    `Created issue: ${issueType}`
  )
}

/**
 * Log issue update
 */
export async function logIssueUpdate(
  userId: number,
  issueId: number,
  status: string
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.ISSUE_UPDATE,
    AUDIT_ENTITIES.ISSUE,
    issueId,
    `Updated issue status to: ${status}`
  )
}

/**
 * Log issue resolve
 */
export async function logIssueResolve(
  userId: number,
  issueId: number
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.ISSUE_RESOLVE,
    AUDIT_ENTITIES.ISSUE,
    issueId,
    'Resolved issue'
  )
}

/**
 * Log issue reject
 */
export async function logIssueReject(
  userId: number,
  issueId: number,
  reason?: string
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.ISSUE_REJECT,
    AUDIT_ENTITIES.ISSUE,
    issueId,
    reason ? `Rejected issue: ${reason}` : 'Rejected issue'
  )
}

/**
 * Log config update
 */
export async function logConfigUpdate(
  userId: number,
  key: string,
  oldValue?: string,
  newValue?: string
): Promise<void> {
  let details = `Updated config: ${key}`
  if (oldValue && newValue) {
    details += ` (${oldValue} → ${newValue})`
  }
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.CONFIG_UPDATE,
    AUDIT_ENTITIES.CONFIG,
    undefined,
    details
  )
}

/**
 * Log backup create
 */
export async function logBackupCreate(
  userId: number,
  filename: string,
  recordCount?: number
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.BACKUP_CREATE,
    AUDIT_ENTITIES.BACKUP,
    undefined,
    recordCount ? `Created backup: ${filename} (${recordCount} records)` : `Created backup: ${filename}`
  )
}

/**
 * Log backup restore
 */
export async function logBackupRestore(
  userId: number,
  filename: string
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.BACKUP_RESTORE,
    AUDIT_ENTITIES.BACKUP,
    undefined,
    `Restored backup: ${filename}`
  )
}

/**
 * Log rating view
 */
export async function logRatingView(
  userId: number,
  deliveryId: number,
  rating: number
): Promise<void> {
  await createAdminAuditLog(
    userId,
    ADMIN_ACTIONS.RATING_VIEW,
    AUDIT_ENTITIES.RATING,
    deliveryId,
    `Viewed rating: ${rating} stars`
  )
}
