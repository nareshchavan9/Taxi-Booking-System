$cabs = @(
    @{vehicleNumber="ABC-1234"; driverName="John Doe"; cabType="SEDAN"; available=$true; currentLocation="Downtown"},
    @{vehicleNumber="XYZ-5678"; driverName="Jane Smith"; cabType="SUV"; available=$true; currentLocation="Airport"},
    @{vehicle Number="EV-9999"; driverName="Bob Johnson"; cabType="HATCHBACK"; available=$false; currentLocation="Mall"}
)

foreach ($cab in $cabs) {
    $json = $cab | ConvertTo-Json -Compress
    try {
        Invoke-RestMethod -Uri "http://localhost:9090/cabs" -Method POST -Body $json -ContentType "application/json"
        Write-Host "Added cab: $($cab.vehicleNumber)"
    } catch {
        Write-Host "Failed to add cab: $_"
    }
}
