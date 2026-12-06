import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Customer } from '../../../domain/entities/customer.entity';
import { Inject } from '@nestjs/common';
import {
  CUSTOMER_REPOSITORY,
  type CustomerRepositoryPort,
} from '../../ports/customer.repository.port';
import { GetCustomersQuery } from '../get-customer.query';
import { CustomerId } from '../../../domain/value-objects/customer-id.vo';
import {
  ApplicationException,
  ApplicationExceptionCode,
} from '../../../../shared/domain/exceptions/application.exception';

@QueryHandler(GetCustomersQuery)
export class GetCustomerHandler implements IQueryHandler<
  GetCustomersQuery,
  Customer | null
> {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepositoryPort,
  ) {}
  async execute(query: GetCustomersQuery): Promise<Customer> {
    const customer = await this.customerRepository.findById(
      new CustomerId(query.customerId),
    );

    if (!customer) {
      throw new ApplicationException(
        `
        Customer with id: ${query.customerId} now found`,
        ApplicationExceptionCode.NOT_FOUND,
      );
    }

    return customer;
  }
}
