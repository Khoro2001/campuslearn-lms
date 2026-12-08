# SQL Server 2022 that creates and seeds CampusLearnDB on first start.
FROM mcr.microsoft.com/mssql/server:2022-latest
COPY --chown=mssql scripts/ /scripts/
COPY --chown=mssql entrypoint.sh /entrypoint.sh
USER root
RUN chmod +x /entrypoint.sh
USER mssql
ENTRYPOINT ["/entrypoint.sh"]
