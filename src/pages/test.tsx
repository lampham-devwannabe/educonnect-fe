import NotificationBanner from '@/components/notificationBanner'

export const ExamplePage = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Notification Banner Examples
        </h1>

        {/* Success Variant */}
        <div>
          <h2 className="text-sm font-semibold text-gray-600 mb-2">Success</h2>
          <NotificationBanner
            variant="success"
            title="You're enrolled in this course!"
          />
        </div>

        {/* Error Variant */}
        <div>
          <h2 className="text-sm font-semibold text-gray-600 mb-2">Error</h2>
          <NotificationBanner
            variant="error"
            title="Enrollment failed. Please try again."
          />
        </div>

        {/* Warning Variant */}
        <div>
          <h2 className="text-sm font-semibold text-gray-600 mb-2">Warning</h2>
          <NotificationBanner
            variant="warning"
            title="Your session will expire in 5 minutes"
          />
        </div>

        {/* Info Variant */}
        <div>
          <h2 className="text-sm font-semibold text-gray-600 mb-2">Info</h2>
          <NotificationBanner
            variant="info"
            title="New features are now available!"
          />
        </div>

        {/* With custom className */}
        <div>
          <h2 className="text-sm font-semibold text-gray-600 mb-2">
            Custom Styling Example
          </h2>
          <NotificationBanner
            variant="success"
            title="Custom margin and shadow applied"
            className="shadow-2xl"
          />
        </div>
      </div>
    </div>
  )
}
