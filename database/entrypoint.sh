#!/bin/bash
# Starts SQL Server, then builds and seeds CampusLearnDB the first time only.
set -e
SQLCMD="/opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P $MSSQL_SA_PASSWORD -C -b"

/opt/mssql/bin/sqlservr &
SERVER_PID=$!

echo "Waiting for SQL Server to accept connections..."
for i in $(seq 1 60); do
  if $SQLCMD -Q "SELECT 1" > /dev/null 2>&1; then break; fi
  sleep 2
done

EXISTS=$($SQLCMD -h -1 -W -Q "SET NOCOUNT ON; SELECT COUNT(*) FROM sys.databases WHERE name = 'CampusLearnDB'")
if [ "$EXISTS" = "0" ]; then
  echo "Creating CampusLearnDB..."
  $SQLCMD -Q "CREATE DATABASE CampusLearnDB"
  for f in /scripts/*.sql; do
    echo "Running $(basename "$f")"
    $SQLCMD -d CampusLearnDB -i "$f" > /dev/null
  done
  echo "CampusLearnDB is ready."
else
  echo "CampusLearnDB already exists, keeping its data."
fi

wait $SERVER_PID
