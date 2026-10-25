import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import { Op } from 'sequelize';

import db from '#database/models/index';
import { findBoxHistory } from '#modules/box/box.repository';
import { getBoxHistoryQuerySchema } from '#modules/box/box.validation';
import { getBoxHistoryService } from '#modules/box/service/box-history.service';
import { getBoxShipmentsService } from '#modules/box/service/box-query.service';
import { countShipmentsByBoxIds } from '#modules/box-shipment/box-shipment.repository';
import { getCourierHistoryQuerySchema } from '#modules/courier/courier.validation';
import { getCourierHistoryService } from '#modules/courier/courier-history.service';
import { findCourierHistory } from '#modules/courier-bag/courier-bag.repository';
import { selectHistoryProofs } from '#modules/delivery-proof/delivery-proof.helper';
import { getHistoryProofs } from '#modules/delivery-proof/delivery-proof.helper';
import { findDriverTripHistory } from '#modules/driver-trip/driver-trip.repository';
import { getDriverTripHistoryQuerySchema } from '#modules/driver-trip/driver-trip.validation';
import { getDriverTripHistoryService } from '#modules/driver-trip/service/driver-trip-history.service';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { errorHandler } from '#shared/middlewares/error.middleware';
import { validateQuery } from '#shared/middlewares/validation.middleware';
import { getHistoryDateRange } from '#shared/utils/history-query';

afterEach(() => mock.restoreAll());

const location = { id: 'L1', code: 'BGR', name: 'Bogor' };
const query = { q: '', page: 1, limit: 10 };
const box = {
  id: 'B1',
  code: 'BOX-001',
  name: 'Dokumen',
  status: 'arrived',
  location,
  destinationLocation: location,
};

test('history validation defaults and rejects invalid, excessive, arbitrary, or unsupported input', () => {
  assert.deepEqual(getBoxHistoryQuerySchema.parse({}), {
    q: '',
    limit: 10,
    outgoing_page: 1,
    incoming_page: 1,
  });
  assert.equal(getDriverTripHistoryQuerySchema.parse({}).type, 'standard');
  for (const schema of [
    getBoxHistoryQuerySchema,
    getDriverTripHistoryQuerySchema,
    getCourierHistoryQuerySchema,
  ]) {
    for (const invalid of [
      { date_from: '2026-02-30' },
      { date_to: '25-10-2026' },
      { date_from: '2026-10-25', date_to: '2026-10-24' },
      { limit: '101' },
      { limit: '0' },
      { limit: '1.5' },
      { q: ['a', 'b'] },
      { location_id: 'other' },
      { user_id: 'other' },
      { courier_id: 'other' },
    ]) {
      assert.equal(schema.safeParse(invalid).success, false, JSON.stringify(invalid));
    }
  }
  assert.equal(
    getDriverTripHistoryQuerySchema.safeParse({ type: 'executive' }).success,
    false
  );
  assert.equal(getCourierHistoryQuerySchema.safeParse({ page: 0 }).success, false);
  assert.equal(getBoxHistoryQuerySchema.safeParse({ outgoing_page: 0 }).success, false);
  assert.equal(getBoxHistoryQuerySchema.safeParse({ page: 1 }).success, false);
  assert.equal(
    getCourierHistoryQuerySchema.parse({ date_from: '2024-02-29', limit: '100' }).limit,
    100
  );
});

test('WIB range includes selected days using exclusive next midnight, including month and year boundaries', () => {
  const range = getHistoryDateRange({ date_from: '2026-12-31', date_to: '2026-12-31' });
  assert.equal(range[Op.gte].toISOString(), '2026-12-30T17:00:00.000Z');
  assert.equal(range[Op.lt].toISOString(), '2026-12-31T17:00:00.000Z');
  assert.equal(
    getHistoryDateRange({ date_to: '2024-02-29' })[Op.lt].toISOString(),
    '2024-02-29T17:00:00.000Z'
  );
});

test('box queries scope outgoing and incoming completed boxes, apply SQL search and independent offsets', async () => {
  const spy = mock.method(db.Box, 'findAndCountAll', async () => ({ count: 0, rows: [] }));
  for (const incoming of [false, true]) {
    await findBoxHistory({
      locationId: 'L1',
      incoming,
      page: incoming ? 2 : 1,
      limit: 10,
      q: 'Box',
      date_from: '2026-10-24',
    });
  }
  const [outgoing, incoming] = spy.mock.calls.map((call) => call.arguments[0]);
  assert.equal(outgoing.where.location_id, 'L1');
  assert.equal(incoming.where.destination_location_id, 'L1');
  assert.equal(incoming.where.status, 'completed');
  assert.equal(outgoing.offset, 0);
  assert.equal(incoming.offset, 10);
  assert.equal(incoming.limit, 10);
  assert.equal(
    incoming.where.completed_at[Op.gte].toISOString(),
    '2026-10-23T17:00:00.000Z'
  );
  assert.equal(incoming.where[Op.and][Op.or].length, 2);
  assert.deepEqual(incoming.order, [
    ['completed_at', 'DESC'],
    ['id', 'DESC'],
  ]);
});

test('box history maps historical counts in a single batch and preserves independent totals', async () => {
  mock.method(db.User, 'findByPk', async () => ({ default_location_id: 'L1' }));
  mock.method(db.Location, 'findByPk', async () => location);
  mock.method(db.Box, 'findAndCountAll', async ({ where }) => ({
    count: where.location_id ? 12 : 21,
    rows: [box],
  }));
  const counts = mock.method(db.BoxShipment, 'findAll', async () => [
    { box_id: 'B1', shipment_count: '3' },
  ]);
  const data = await getBoxHistoryService('PIC1', {
    ...query,
    outgoing_page: 1,
    incoming_page: 2,
  });
  assert.equal(data.outgoing.rows[0].shipment_count, 3);
  assert.equal(data.incoming.rows[0].location.id, 'L1');
  assert.deepEqual(data.incoming.pagination, {
    page: 2,
    limit: 10,
    totalData: 21,
    totalPage: 3,
  });
  assert.equal(data.outgoing.pagination.totalData, 12);
  assert.equal(counts.mock.callCount(), 1);
  assert.equal(Object.hasOwn(counts.mock.calls[0].arguments[0].where, 'removed_at'), false);
});

test('historical shipment counts query existing relations without removed filter; active count stays unchanged', async () => {
  const spy = mock.method(db.BoxShipment, 'findAll', async () => []);
  await countShipmentsByBoxIds(['B1'], false);
  await countShipmentsByBoxIds(['B1'], true);
  assert.equal(Object.hasOwn(spy.mock.calls[0].arguments[0].where, 'removed_at'), false);
  assert.equal(spy.mock.calls[1].arguments[0].where.removed_at, null);
  assert.deepEqual(await countShipmentsByBoxIds([], false), []);
  assert.equal(spy.mock.callCount(), 2);
});

test('completed incoming box detail allows destination PIC and denies unrelated locations', async () => {
  mock.method(db.User, 'findByPk', async () => ({ default_location_id: 'L1' }));
  mock.method(db.User, 'findOne', async () => ({ role: 'pic' }));
  mock.method(db.Box, 'findByPk', async () => ({
    ...box,
    status: 'completed',
    location_id: 'L2',
    destination_location_id: 'L1',
  }));
  const shipments = mock.method(db.BoxShipment, 'findAll', async () => []);
  assert.deepEqual((await getBoxShipmentsService('B1', 'PIC1', false)).shipments, []);
  assert.equal(
    Object.hasOwn(shipments.mock.calls[0].arguments[0].where, 'removed_at'),
    false
  );
  mock.method(db.Box, 'findByPk', async () => ({
    ...box,
    status: 'completed',
    location_id: 'L2',
    destination_location_id: 'L3',
  }));
  await assert.rejects(getBoxShipmentsService('B1', 'PIC1', false), { statusCode: 403 });
});

test('trip SQL applies standard/completed and driver OR kenek, no box status predicate', async () => {
  const spy = mock.method(db.DriverTrip, 'findAndCountAll', async () => ({
    count: 0,
    rows: [],
  }));
  await findDriverTripHistory({ ...query, userId: 'U1', q: 'TRIP', page: 2 });
  const options = spy.mock.calls[0].arguments[0];
  assert.equal(options.where.status, 'completed');
  assert.equal(options.where.trip_type, 'standard');
  assert.deepEqual(options.where[Op.or], [{ driver_id: 'U1' }, { kenek_id: 'U1' }]);
  assert.equal(options.where[Op.and][Op.or].length, 3);
  assert.equal(options.include[0].where, undefined);
  assert.equal(options.offset, 10);
  assert.deepEqual(options.order, [
    ['completed_at', 'DESC'],
    ['id', 'DESC'],
  ]);
});

test('trip history maps crew roles and arrived box without duplicates or requiring proof', async () => {
  mock.method(db.DriverTrip, 'findAndCountAll', async () => ({
    count: 1,
    rows: [
      {
        id: 'T1',
        driver_id: 'D1',
        kenek_id: 'K1',
        trip_type: 'standard',
        status: 'completed',
        box,
      },
    ],
  }));
  mock.method(db.BoxShipment, 'findAll', async (options) =>
    options.group ? [{ box_id: 'B1', shipment_count: '2' }] : []
  );
  for (const [userId, role] of [
    ['D1', 'driver'],
    ['K1', 'kenek'],
  ]) {
    const data = await getDriverTripHistoryService(userId, query);
    assert.equal(data.rows.length, 1);
    assert.equal(data.rows[0].trip.my_role, role);
    assert.equal(data.rows[0].box.status, 'arrived');
    assert.equal(data.rows[0].box.shipment_count, 2);
    assert.equal(data.rows[0].delivery_proof, null);
  }
});

test('courier pagination uses delivered bag/user scope, independent shipment state and removed_at', async () => {
  const count = mock.method(db.CourierBag, 'count', async () => 15);
  const find = mock.method(db.CourierBag, 'findAll', async (options) =>
    options.limit ? [{ id: 125 }] : [{ id: 125, removed_at: new Date() }]
  );
  const data = await findCourierHistory({
    ...query,
    courierId: 'C1',
    page: 2,
    q: 'Siti',
    date_to: '2026-10-25',
  });
  assert.equal(data.count, 15);
  assert.equal(data.rows[0].id, 125);
  const options = count.mock.calls[0].arguments[0];
  assert.equal(options.where.courier_id, 'C1');
  assert.equal(options.where.status, 'delivered');
  assert.equal(Object.hasOwn(options.where, 'removed_at'), false);
  assert.equal(options.include[0].where, undefined);
  assert.equal(options.where[Op.and][Op.or].length, 2);
  assert.equal(find.mock.calls[0].arguments[0].offset, 10);
  assert.deepEqual(find.mock.calls[0].arguments[0].order, [
    ['delivered_at', 'DESC'],
    ['id', 'DESC'],
  ]);
  assert.equal(find.mock.calls[1].arguments[0].include[0].include[1].separate, true);
});

test('courier mapping retains each bag activity with same recipient and pending recipient confirmation', async () => {
  mock.method(db.CourierBag, 'count', async () => 2);
  const shipment = {
    id: 'S1',
    code: 'SHP-001',
    status: 'at_destination',
    recipient_name: 'Siti',
    items: [{ id: 1, item_name: 'Dokumen', quantity: 2 }],
  };
  mock.method(db.CourierBag, 'findAll', async (options) =>
    options.limit
      ? [{ id: 1 }, { id: 2 }]
      : [1, 2].map((id) => ({
          id,
          shipment_id: 'S1',
          status: 'delivered',
          removed_at: new Date(),
          shipment,
        }))
  );
  const data = await getCourierHistoryService('C1', query);
  assert.deepEqual(
    data.rows.map((row) => row.courier_bag_id),
    [1, 2]
  );
  assert.equal(data.rows[0].shipment_status, 'at_destination');
  assert.equal(data.rows[0].items[0].name, 'Dokumen');
  assert.equal(data.rows[0].item_count, 1);
  assert.equal(data.rows[0].delivery_proof, null);
});

const start = new Date('2026-10-25T03:00:00Z');
const end = new Date(start.getTime() + 1000);
const proof = {
  id: 1,
  shipment_id: 'S1',
  uploaded_by_id: 'D1',
  file_url: '/arrival.jpg',
  created_at: start,
};
const arrival = {
  shipment_id: 'S1',
  driver_trip_id: 'T1',
  actor_id: 'D1',
  event_type: 'at_destination',
  created_at: start,
};
const tripContext = {
  id: 'T1',
  tripId: 'T1',
  actorIds: ['D1', 'K1'],
  shipmentIds: ['S1', 'S2'],
  start,
  end,
};

test('arrival proof requires crew, shipment, arrival time and corresponding trip event; same URL copies are allowed', () => {
  assert.equal(selectHistoryProofs([tripContext], [proof], [arrival]).get('T1').id, 1);
  for (const invalid of [
    { ...proof, uploaded_by_id: 'C1' },
    { ...proof, shipment_id: 'OTHER' },
    { ...proof, created_at: end },
  ]) {
    assert.equal(selectHistoryProofs([tripContext], [invalid], [arrival]).size, 0);
  }
  assert.equal(
    selectHistoryProofs([tripContext], [proof], [{ ...arrival, driver_trip_id: 'OTHER' }])
      .size,
    0
  );
  const second = { ...proof, id: 2, shipment_id: 'S2' };
  assert.equal(
    selectHistoryProofs(
      [tripContext],
      [proof, second],
      [arrival, { ...arrival, shipment_id: 'S2' }]
    ).size,
    1
  );
  assert.equal(
    selectHistoryProofs(
      [tripContext],
      [proof, { ...second, file_url: '/different.jpg' }],
      [arrival, { ...arrival, shipment_id: 'S2' }]
    ).size,
    0
  );
});

test('courier proof requires matching bag metadata, courier, and handover event; ambiguous stages return null', () => {
  const context = { id: 125, actorIds: ['C1'], shipmentIds: ['S1'], start, end };
  const courierProof = { ...proof, uploaded_by_id: 'C1' };
  const handover = {
    ...arrival,
    driver_trip_id: null,
    actor_id: 'C1',
    event_type: 'handed_to_recipient',
    metadata: { courier_bag_id: 125 },
  };
  assert.equal(selectHistoryProofs([context], [courierProof], [handover]).get(125).id, 1);
  assert.equal(selectHistoryProofs([context], [proof], [arrival]).size, 0);
  assert.equal(
    selectHistoryProofs(
      [context],
      [courierProof],
      [{ ...handover, metadata: { courier_bag_id: 126 } }]
    ).size,
    0
  );
  assert.equal(selectHistoryProofs([context], [courierProof], [arrival, handover]).size, 0);
  assert.equal(
    selectHistoryProofs([context], [courierProof, { ...courierProof, id: 2 }], [handover])
      .size,
    0
  );
  assert.equal(
    selectHistoryProofs([tripContext], [proof], [{ ...handover, actor_id: 'D1' }]).size,
    0
  );
});

test('empty histories return empty rows and zero totals without loading proof candidates', async () => {
  mock.method(db.User, 'findByPk', async () => ({ default_location_id: 'L1' }));
  mock.method(db.Location, 'findByPk', async () => location);
  mock.method(db.Box, 'findAndCountAll', async () => ({ count: 0, rows: [] }));
  mock.method(db.DriverTrip, 'findAndCountAll', async () => ({ count: 0, rows: [] }));
  mock.method(db.CourierBag, 'count', async () => 0);
  mock.method(db.CourierBag, 'findAll', async () => []);
  const proofs = mock.method(db.DeliveryProof, 'findAll', async () => []);
  const boxes = await getBoxHistoryService('PIC1', {
    ...query,
    outgoing_page: 1,
    incoming_page: 1,
  });
  assert.deepEqual(boxes.outgoing.rows, []);
  for (const data of [
    boxes.incoming,
    await getDriverTripHistoryService('D1', query),
    await getCourierHistoryService('C1', query),
  ]) {
    assert.deepEqual(data.rows, []);
    assert.equal(data.pagination.totalData, 0);
    assert.equal(data.pagination.totalPage, 0);
  }
  assert.equal(proofs.mock.callCount(), 0);
});

test('PIC account and location errors follow existing error contract', async () => {
  const user = mock.method(db.User, 'findByPk', async () => null);
  await assert.rejects(getBoxHistoryService('PIC1', query), { statusCode: 404 });
  user.mock.mockImplementation(async () => ({}));
  await assert.rejects(getBoxHistoryService('PIC1', query), { statusCode: 400 });
  user.mock.mockImplementation(async () => ({ default_location_id: 'L1' }));
  mock.method(db.Location, 'findByPk', async () => null);
  await assert.rejects(getBoxHistoryService('PIC1', query), { statusCode: 404 });
});

test('authentication, role gates and query validation preserve 401/403/400 responses', async () => {
  let error;
  await authenticate({ headers: {} }, {}, (value) => {
    error = value;
  });
  assert.equal(error.statusCode, 401);
  authorize(['pic'])({ user: { roles: ['courier'] } }, {}, (value) => {
    error = value;
  });
  assert.equal(error.statusCode, 403);
  authorize(['driver'])({ user: { roles: ['user', 'driver'] } }, {}, (value) => {
    error = value;
  });
  assert.equal(error, undefined);
  validateQuery(getCourierHistoryQuerySchema)({ query: { limit: 101 } }, {}, (value) => {
    error = value;
  });
  const res = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  errorHandler(error, {}, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
  assert.equal(res.body.message, 'Validasi data gagal');
  assert.equal(res.body.data[0].field, 'limit');
});

test('proof candidates and tracking are fetched in two batch queries for a whole page', async () => {
  const proofs = mock.method(db.DeliveryProof, 'findAll', async () => [proof]);
  const events = mock.method(db.ShipmentTracking, 'findAll', async () => [arrival]);
  const activities = [
    { id: 'T1', tripId: 'T1', shipmentIds: ['S1'], actorIds: ['D1'], occurredAt: start },
    { id: 'T2', tripId: 'T2', shipmentIds: ['S2'], actorIds: ['D2'], occurredAt: end },
  ];
  const result = await getHistoryProofs(activities);
  assert.equal(result.get('T1').id, 1);
  assert.equal(result.has('T2'), false);
  assert.equal(proofs.mock.callCount(), 1);
  assert.equal(events.mock.callCount(), 1);
  assert.equal(proofs.mock.calls[0].arguments[0].where[Op.or].length, 2);
  assert.equal(events.mock.calls[0].arguments[0].where[Op.or].length, 2);
});

test('PIC without a default location cannot access a completed box without destination', async () => {
  mock.method(db.User, 'findByPk', async () => ({ default_location_id: null }));
  mock.method(db.User, 'findOne', async () => ({ role: 'pic' }));
  mock.method(db.Box, 'findByPk', async () => ({
    ...box,
    status: 'completed',
    location_id: 'L2',
    destination_location_id: null,
  }));
  await assert.rejects(getBoxShipmentsService('B1', 'PIC1', false), { statusCode: 403 });
});

test('real Sequelize generates MySQL history SQL with valid aliases and no collection joins in pagination', async () => {
  const statements = [];
  mock.method(db.sequelize, 'query', async (sql, options) => {
    statements.push(sql);
    return options.plain ? { count: 0 } : [];
  });
  const filters = {
    ...query,
    q: 'Dokumen',
    date_from: '2026-10-24',
    date_to: '2026-10-25',
  };
  await findBoxHistory({ ...filters, locationId: 'L1', incoming: true });
  await findDriverTripHistory({ ...filters, userId: 'D1' });
  await findCourierHistory({ ...filters, courierId: 'C1' });
  assert.equal(statements.length, 6);
  const sql = statements.join('\n');
  assert.match(sql, /LOWER\(`Box`\.`code`\)/);
  assert.match(sql, /LOWER\(`box`\.`name`\)/);
  assert.match(sql, /LOWER\(`shipment`\.`recipient_name`\)/);
  assert.match(sql, /`DriverTrip`\.`trip_type` = 'standard'/);
  assert.match(sql, /`CourierBag`\.`courier_id` = 'C1'/);
  assert.match(sql, /LIMIT 0, 10/);
  assert.doesNotMatch(
    sql,
    /JOIN `box_shipments`|JOIN `delivery_proofs`|JOIN `shipment_items`/
  );
});

test('history routes are static and protected with intended role and query validation', async () => {
  const modules = await Promise.all([
    import('#modules/box/box.route'),
    import('#modules/driver-trip/driver-trip.route'),
    import('#modules/courier/courier.route'),
  ]);
  for (const [index, role] of ['pic', 'driver', 'courier'].entries()) {
    const router = modules[index].default;
    const routeIndex = router.stack.findIndex((layer) => layer.route?.path === '/history');
    assert.ok(routeIndex >= 0);
    const route = router.stack[routeIndex].route;
    assert.equal(route.methods.get, true);
    const handlers = route.stack.map((layer) => layer.handle);
    let error;
    const roleHandler = handlers[index === 2 ? 0 : 1];
    roleHandler({ user: { roles: [role] } }, {}, (value) => {
      error = value;
    });
    assert.equal(error, undefined);
    roleHandler({ user: { roles: ['user'] } }, {}, (value) => {
      error = value;
    });
    assert.equal(error.statusCode, 403);
    const request = { query: {} };
    handlers[index === 2 ? 1 : 2](request, {}, () => {});
    assert.equal(request.validatedQuery.limit, 10);
    if (index !== 2) assert.equal(handlers[0], authenticate);
    else assert.equal(router.stack[0].handle, authenticate);
    assert.ok(
      router.stack
        .slice(0, routeIndex)
        .every((layer) => !layer.route?.path.startsWith('/:'))
    );
  }
});
