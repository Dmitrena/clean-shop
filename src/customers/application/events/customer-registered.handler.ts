import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { CustomerRegisteredEvent } from '../../domain/events/customer-registered.event';
import { Inject } from '@nestjs/common';
import { NOTIFICATION_SERVICE } from '../ports/notification.port';
import type { NotificationPort } from '../ports/notification.port';

@EventsHandler(CustomerRegisteredEvent)
export class CustomerRegisteredHandler implements IEventHandler<CustomerRegisteredEvent> {
  constructor(
    @Inject(NOTIFICATION_SERVICE)
    private readonly notificationService: NotificationPort,
  ) {}
  async handle(event: CustomerRegisteredEvent) {
    await this.notificationService.sendNotification({
      recipientId: event.customerId,
      subject: 'Welcome',
      message: `Welcome to Clean SHop ${event.firstName}`,
    });
  }
}
