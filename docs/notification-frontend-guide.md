# Notification Frontend Implementation Guide

## Overview
Real-time notifications are delivered via WebSocket using STOMP protocol. Notifications are sent to user-specific queues.

## WebSocket Connection

### Endpoint
```
ws://your-domain/ws/notifications
```

### Connection Setup (using SockJS + STOMP.js)

```javascript
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const socket = new SockJS('http://your-domain/ws/notifications');
const stompClient = new Client({
  webSocketFactory: () => socket,
  reconnectDelay: 5000,
  heartbeatIncoming: 4000,
  heartbeatOutgoing: 4000,
});

// Connect with JWT token
stompClient.configure({
  connectHeaders: {
    Authorization: `Bearer ${yourJwtToken}`
  }
});

stompClient.activate();
```

### Subscribe to Notifications

```javascript
stompClient.onConnect = () => {
  // Subscribe to user-specific notification queue
  stompClient.subscribe('/user/queue/notifications', (message) => {
    const notification = JSON.parse(message.body);
    handleNotification(notification);
  });
};
```

## Notification Object Structure

```typescript
interface NotificationResponse {
  id: number;
  message: string;          // Required
  type: 'TYPICAL' | 'BOOKING_INVITE';
  isRead: boolean;
  timestamp: string;        // ISO 8601 format
  imageUrl?: string;        // Optional
  actionLink?: string;      // Optional - frontend route
}
```

## Notification Types

### TYPICAL
Standard notification. Display normally.

### BOOKING_INVITE
Special handling for booking invitations:
- Show accept/reject buttons
- Make request to actionLink if either accept/reject button is clicked 
- POST api/students/update-invite/{bookingId} - already set in the actionLink, just need to pass in additional request param boolean accept (true/false)

## Action Links

Action links are relative paths that your frontend should handle:

| Link Pattern | Route |
|------------|-------|
| `/api/students/booking/{bookingId}/update-invite` | Accept/Reject booking API |
| `/sessions/{sessionId}` | Session attendance page |
| `/schedule` | Schedule change details |
| `/profile` | Verification process page |

**Note:** Append IDs manually (e.g., `/booking/12`)

## REST API Endpoints

### Get Notifications (Paginated)
```
GET /api/notifications?page=0&size=10
```

### Mark as Read
```
PUT /api/notifications/{notificationId}/read
```

### Mark All as Read
```
PUT /api/notifications/read-all
```

### Count unread notifications
```
GET /api/notifications/unread-count
```

## Best Practices
1. **Reconnection**: Implement automatic reconnection on disconnect
2. **Token Refresh**: Update WebSocket connection headers when JWT token refreshes
3. **Badge Count**: Poll `/api/notifications/unread/count` periodically or update on each notification
4. **Error Handling**: Handle connection failures gracefully
5. **Performance**: Debounce notification list updates if receiving many notifications

