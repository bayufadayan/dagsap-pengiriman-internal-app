export default function getDriverLocation(driver, locations) {
  if (driver.defaultLocation) {
    return driver.defaultLocation;
  }

  if (driver.default_location) {
    return driver.default_location;
  }

  return (
    locations.find((location) => String(location.id) === String(driver.default_location_id)) ?? null
  );
}
