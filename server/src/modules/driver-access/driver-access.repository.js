import db from '#database/models/index';

const { DriverAccess } = db;

export const findByUserIdAndAccessKey = (userId, accessKey, transaction) => {
  const options = {
    where: {
      user_id: userId,
      access_key: accessKey,
    },
    transaction,
  };

  if (transaction) {
    options.lock = transaction.LOCK.UPDATE;
  }

  return DriverAccess.findOne(options);
};
