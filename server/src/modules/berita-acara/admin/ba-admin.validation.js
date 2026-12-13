import z from 'zod';

const id = z.union([
  z.string().regex(/^[1-9]\d*$/, 'ID tidak valid'),
  z.number().int().positive(),
]).transform(String).refine((value) => BigInt(value) <= 18446744073709551615n, 'ID tidak valid');
const role = z.enum(['creator', 'verificator']);
const status = z.enum(['draft', 'active', 'inactive']);
const name = z.string().trim().min(1).max(100);
const field = z.object({
  key: z.string().trim().regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/).max(100).refine((value) => value !== 'ba_number', 'ba_number adalah field sistem'),
  label: z.string().trim().min(1).max(100),
  type: z.enum(['string', 'number', 'date', 'textarea']),
  required: z.boolean(),
}).strict();
const fields = z.array(field).refine((items) => new Set(items.map((item) => item.key)).size === items.length, 'Key field tidak boleh duplikat');
const step = z.object({
  sequence: z.number().int().positive(),
  label: name,
  role,
}).strict();
const steps = z.array(step).min(1).refine((items) => new Set(items.map((item) => item.sequence)).size === items.length, 'Sequence tidak boleh duplikat');
const mappingStep = z.object({
  ba_approval_flow_step_id: id,
  user_id: z.string().trim().min(1).max(21),
}).strict();
const mappingSteps = z.array(mappingStep).min(1).refine((items) => new Set(items.map((item) => item.ba_approval_flow_step_id)).size === items.length, 'Step tidak boleh duplikat');
const typeFields = {
  code: z.string().trim().min(1).max(50),
  name,
  template_url: z.url().max(500).refine((value) => URL.canParse(value) && ['http:', 'https:'].includes(new URL(value).protocol), 'URL harus menggunakan HTTP atau HTTPS'),
  fields,
  status,
};
const nonEmpty = (value) => Object.keys(value).length > 0;

export const idParamsSchema = z.object({ id }).strict();
export const emptyQuerySchema = z.object({}).strict();
export const flowQuerySchema = z.object({ type_id: id.optional() }).strict();
export const mappingQuerySchema = z.object({ flow_id: id.optional() }).strict();
export const userRoleSchema = z.object({ user_id: z.string().trim().min(1).max(21), role }).strict();
export const userIdParamsSchema = z.object({ userId: z.string().trim().min(1).max(21) }).strict();
const userRoles = z.array(role).max(2).refine((items) => new Set(items).size === items.length, 'Role tidak boleh duplikat');
export const replaceUserRolesSchema = z.object({
  roles: userRoles,
  expected_roles: userRoles,
}).strict();
export const createTypeSchema = z.object({ ...typeFields, status: status.optional() }).strict();
export const patchTypeSchema = z.object(typeFields).partial().strict().refine(nonEmpty, 'Minimal satu field harus diubah');
export const createFlowSchema = z.object({ ba_type_id: id, name, steps }).strict();
export const patchFlowSchema = z.object({ name, status, steps }).partial().strict().refine(nonEmpty, 'Minimal satu field harus diubah');
export const createMappingSchema = z.object({ ba_approval_flow_id: id, name, steps: mappingSteps }).strict();
export const patchMappingSchema = z.object({ name, status, steps: mappingSteps }).partial().strict().refine(nonEmpty, 'Minimal satu field harus diubah');
