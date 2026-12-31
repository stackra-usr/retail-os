/**
 * Stackra file contract:
 * Purpose: List shifts for one store.
 * Boundary: live store grant.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { ShiftRejectedError } from "#modules/shifts/errors/shift-rejected.error";
import type { ListShiftsInput } from "#modules/shifts/schemas/list-shifts-input.schema";
import { ListShiftsOutput } from "#modules/shifts/schemas/list-shifts-output.schema";
import { ShiftView } from "#modules/shifts/schemas/shift-view.schema";
import type { ShiftRecordService } from "#modules/shifts/services/shift-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Authenticated shift list. */
export class ListShiftsQuery extends Query({
  key: "shift.list",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly shifts: ShiftRecordService,
  ) {
    super();
  }

  /** Documents the ListShiftsQuery handle declaration in this file. */
  async handle(input: ListShiftsInput, ctx: QueryContext): Promise<ListShiftsOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw ShiftRejectedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const rows = await this.shifts.find({ storeId: input.storeId });
    return ListShiftsOutput.create({
      shifts: rows.map((row) =>
        ShiftView.create({
          shiftId: row.id,
          deviceId: row.deviceId,
          state: row.state,
          floatMinor: row.floatMinor,
          expectedMinor: row.expectedMinor,
        }),
      ),
    });
  }
}
