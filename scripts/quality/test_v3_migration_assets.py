import unittest
from audit_v3_migration_assets import stable_asset_identity

class MigrationAssetIdentityTests(unittest.TestCase):
    def test_asset_identity_is_package_relative_and_portable(self):
        self.assertEqual(
            stable_asset_identity("Bluent.UI", r"assets\file-types\archive.svg"),
            "package://Bluent.UI/assets/file-types/archive.svg",
        )

    def test_asset_identity_does_not_depend_on_nuget_cache_root(self):
        first = stable_asset_identity("Bluent.UI.Charts", "staticwebassets/bluent.ui.charts.js")
        second = stable_asset_identity("Bluent.UI.Charts", "staticwebassets/bluent.ui.charts.js")
        self.assertEqual(first, second)
        self.assertNotIn(":\\", first)
        self.assertNotIn("/Users/", first)

if __name__ == "__main__":
    unittest.main()
