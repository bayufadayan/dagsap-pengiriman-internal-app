export function canUserDecideBaApproval(record, approval, userId, canVerify) {
  return Boolean(
    canVerify &&
      userId !== null &&
      userId !== undefined &&
      record?.status === "pending" &&
      approval?.status === "pending" &&
      approval.step?.role === "verificator" &&
      approval.pic?.id !== null &&
      approval.pic?.id !== undefined &&
      String(approval.pic.id) === String(userId),
  );
}
