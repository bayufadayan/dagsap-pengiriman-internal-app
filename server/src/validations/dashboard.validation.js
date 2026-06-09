import { z } from 'zod';

import {
    SHIPMENT_STATUS,
} from '#constants/enums.constants';

const shipmentStatusSchema = z.preprocess(
    (value) => {
        if (value === undefined || value === null || value === '') {
            return undefined;
        }

        if (typeof value === 'string') {
            return value.toUpperCase().trim();
        }

        return value;
    },
    z
        .enum([...Object.values(SHIPMENT_STATUS)], {
            message: 'Status shipment tidak valid',
        })
        .optional()
);

export const dashboardQuerySchema = z.object({
    status: shipmentStatusSchema,
    q: z.string().trim().optional().default(''),
    page: z.coerce
        .number()
        .int('Page harus berupa angka bulat')
        .min(1, 'Page minimal 1')
        .optional()
        .default(1),
    limit: z.coerce
        .number()
        .int('Limit harus berupa angka bulat')
        .min(1, 'Limit minimal 1')
        .max(20, 'Limit dashboard maksimal 20')
        .optional()
        .default(5),
});
