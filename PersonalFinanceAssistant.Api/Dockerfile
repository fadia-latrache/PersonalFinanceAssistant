# See https://aka.ms/customizecontainer to learn how to customize your debug container and how Visual Studio uses this Dockerfile to build your images for faster debugging.

# This stage is used when running from VS in fast mode (Default for Debug configuration)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
ARG APP_UID=1000
# Create a non-root user with the requested UID to run the app. Commands are guarded
# with || true to avoid build failure on images missing useradd/groupadd (best-effort).
RUN set -eux; \
    if ! id -u "$APP_UID" >/dev/null 2>&1; then \
      groupadd -g "$APP_UID" appgroup 2>/dev/null || true; \
      useradd -u "$APP_UID" -g appgroup -m -s /bin/sh appuser 2>/dev/null || true; \
    fi
USER appuser
WORKDIR /app
EXPOSE 8080
EXPOSE 8081


# This stage is used to build the service project
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src
COPY ["PersonalFinanceAssistant.Api/PersonalFinanceAssistant.Api.csproj", "PersonalFinanceAssistant.Api/"]
RUN dotnet restore "./PersonalFinanceAssistant.Api/PersonalFinanceAssistant.Api.csproj"
COPY . .
WORKDIR "/src/PersonalFinanceAssistant.Api"
RUN dotnet build "./PersonalFinanceAssistant.Api.csproj" -c $BUILD_CONFIGURATION -o /app/build

# This stage is used to publish the service project to be copied to the final stage
FROM build AS publish
ARG BUILD_CONFIGURATION=Release
RUN dotnet publish "./PersonalFinanceAssistant.Api.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

# This stage is used in production or when running from VS in regular mode (Default when not using the Debug configuration)
FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "PersonalFinanceAssistant.Api.dll"]