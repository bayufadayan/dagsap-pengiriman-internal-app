import { DataTypes, Model } from 'sequelize';

export default class CourierBag extends Model {
  static associate(models) {
    CourierBag.belongsTo(models.User, {
      foreignKey: 'courier_id',
      as: 'courier',
    });

    CourierBag.belongsTo(models.Shipment, {
      foreignKey: 'shipment_id',
      as: 'shipment',
    });
  }
}

export const initCourierBag = (sequelize) => {
  CourierBag.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      courier_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },

      shipment_id: {
        type: DataTypes.STRING(21),
        allowNull: false,
      },

      added_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },

      removed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'CourierBag',
      tableName: 'courier_bag',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return CourierBag;
};
