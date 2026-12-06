import { customers } from './../../../shared/infrastructure/db/postgres/schema/customers.schema';
import { Inject, Injectable } from '@nestjs/common';
import { CustomerRepositoryPort } from '../../application/ports/customer.repository.port';
import { DRIZZLE } from '../../../shared/infrastructure/db/postgres/drizzle.provider';
import type { DrizzleDB } from '../../../shared/infrastructure/db/postgres/drizzle.provider';
import { Customer } from '../../domain/entities/customer.entity';
import { CustomerId } from '../../domain/value-objects/customer-id.vo';
import { Email } from '../../domain/value-objects/email.vo';
import { eq } from 'drizzle-orm';

type CustomerRow = typeof customers.$inferSelect;

@Injectable()
export class DrizzleCustomerRepository implements CustomerRepositoryPort {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

  async save(customer: Customer): Promise<void> {
    const data = DrizzleCustomerRepository.toPersistence(customer);

    await this.db
      .insert(customers)
      .values(data)
      .onConflictDoUpdate({
        target: customers.id,
        set: {
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
          isActive: data.isActive,
          updatedAt: data.updatedAt,
        },
      });
  }

  async findById(id: CustomerId): Promise<Customer | null> {
    const rows = await this.db
      .select()
      .from(customers)
      .where(eq(customers.id, id.getValue()));

    if (rows.length === 0) {
      return null;
    }

    return DrizzleCustomerRepository.toDomain(rows[0]);
  }

  async findByEmail(email: Email): Promise<Customer | null> {
    const rows = await this.db
      .select()
      .from(customers)
      .where(eq(customers.email, email.getValue()));

    if (rows.length === 0) {
      return null;
    }

    return DrizzleCustomerRepository.toDomain(rows[0]);
  }

  async findAll(): Promise<Customer[]> {
    const rows = await this.db.select().from(customers);

    return rows.map((row) => DrizzleCustomerRepository.toDomain(row));
  }

  async delete(id: CustomerId): Promise<void> {
    await this.db.delete(customers).where(eq(customers.id, id.getValue()));
  }

  private static toPersistence(customer: Customer): CustomerRow {
    return {
      id: customer.getId().getValue(),
      email: customer.getEmail().getValue(),
      firstName: customer.getFirstName(),
      lastName: customer.getLastName(),
      phone: customer.getPhone(),
      isActive: customer.getIsActive(),
      createdAt: customer.getCreatedAt(),
      updatedAt: customer.getUpdatedAt(),
    };
  }

  private static toDomain(row: CustomerRow) {
    return Customer.reconstitute({
      id: new CustomerId(row.id),
      email: new Email(row.email),
      firstName: row.firstName,
      lastName: row.lastName,
      phone: row.phone,
      isActive: row.isActive,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }
}
