import z from 'zod';

import {
  DRIVER_ACCESS,
  LOCATION_ACCESS_TYPE,
  LOCATION_TYPE,
  OPERATION_MODE,
  PICKUP_METHOD,
  ROLE,
} from '#shared/constants/enum.constants';
import { booleanQuerySchema } from '#shared/utils/validation-helper';

const role = z.enum(Object.values(ROLE));
const locationId = z.string().trim().length(21);

export const idParamsSchema = z.object({ id: locationId });
export const listQuerySchema = z.object({
  q: z.string().trim().max(100).default(''),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  is_active: booleanQuerySchema.optional(),
  role: role.optional(),
  has_role: role.optional(),
  type: z.enum(Object.values(LOCATION_TYPE)).optional(),
  access_type: z.enum(Object.values(LOCATION_ACCESS_TYPE)).optional(),
  operation_mode: z.enum(Object.values(OPERATION_MODE)).optional(),
  pickup_method: z.enum(Object.values(PICKUP_METHOD)).optional(),
  default_location_id: locationId.optional(),
  sort_by: z.string().max(30).default('created_at'),
  sort_order: z.enum(['asc', 'desc', 'ASC', 'DESC']).transform((value) => value.toUpperCase()).default('DESC'),
});

const locationFields = {
  name: z.string().trim().min(1).max(150),
  code: z.string().trim().max(50),
  type: z.enum(Object.values(LOCATION_TYPE)),
  access_type: z.enum(Object.values(LOCATION_ACCESS_TYPE)),
  operation_mode: z.enum(Object.values(OPERATION_MODE)),
  pickup_method: z.enum(Object.values(PICKUP_METHOD)),
  area: z.string().trim().max(150).nullable(),
  city: z.string().trim().max(150).nullable(),
  address: z.string().trim().nullable(),
  phone: z.string().trim().max(30).nullable(),
  is_active: z.boolean(),
};
export const createLocationSchema = z.object({
  name: locationFields.name,
  code: locationFields.code.optional(),
  type: locationFields.type.default(LOCATION_TYPE.OFFICE),
  access_type: locationFields.access_type.default(LOCATION_ACCESS_TYPE.STANDARD),
  operation_mode: locationFields.operation_mode.default(OPERATION_MODE.STANDARD),
  pickup_method: locationFields.pickup_method.default(PICKUP_METHOD.DRIVER_SELF_SERVICE),
  area: locationFields.area.optional(),
  city: locationFields.city.optional(),
  address: locationFields.address.optional(),
  phone: locationFields.phone.optional(),
  is_active: locationFields.is_active.default(true),
}).strict();
export const updateLocationSchema = z.object({ ...locationFields, code: locationFields.code.min(1) }).partial().strict().refine(
  (value) => Object.keys(value).length > 0, 'Minimal satu field harus diubah'
);

const userFields = {
  employee_id: z.string().trim().min(1).max(50),
  name: z.string().trim().min(3).max(150),
  email: z.email().nullable(),
  phone: z.string().trim().max(30).nullable(),
  position: z.string().trim().max(100).nullable(),
  default_location_id: locationId.nullable(),
  is_active: z.boolean(),
};
export const createUserSchema = z.object({
  employee_id: userFields.employee_id,
  name: userFields.name,
  email: userFields.email.optional(),
  phone: userFields.phone.optional(),
  position: userFields.position.optional(),
  default_location_id: userFields.default_location_id.optional(),
  is_active: userFields.is_active.default(true),
  password: z.string().min(6).max(100),
  primary_role: role.default(ROLE.USER),
  roles: z.array(role).min(1).optional(),
  driver_access: z.enum(Object.values(DRIVER_ACCESS)).nullable().optional(),
}).strict().refine(
  (value) => !value.roles || value.roles.includes(value.primary_role),
  { message: 'Role utama harus termasuk di dalam roles', path: ['roles'] }
);
export const updateUserSchema = z.object(userFields).partial().strict().refine(
  (value) => Object.keys(value).length > 0, 'Minimal satu field harus diubah'
);
export const updateUserRolesSchema = z.object({
  primary_role: role,
  roles: z.array(role).min(1),
  driver_access: z.enum(Object.values(DRIVER_ACCESS)).nullable().optional(),
}).strict().refine(
  (value) => value.roles.includes(value.primary_role),
  { message: 'Role utama harus termasuk di dalam roles', path: ['roles'] }
);
export const relatedQuerySchema = z.object({
  relation: z.enum([
    'users', 'boxes', 'origin_shipments', 'destination_shipments', 'current_shipments',
    'outgoing_trips', 'incoming_trips', 'created_shipments', 'sent_shipments',
    'received_shipments', 'driver_trips', 'helper_trips', 'box_actions', 'tracking', 'delivery_proofs',
  ]),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sort_by: z.string().max(30).optional(),
  sort_order: z.enum(['asc', 'desc', 'ASC', 'DESC']).optional(),
}).strict();
