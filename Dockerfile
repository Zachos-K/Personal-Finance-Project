FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build

WORKDIR /src

COPY src/PersonalFinance.Domain/PersonalFinance.Domain.csproj src/PersonalFinance.Domain/
COPY src/PersonalFinance.Application/PersonalFinance.Application.csproj src/PersonalFinance.Application/
COPY src/PersonalFinance.Infrastructure/PersonalFinance.Infrastructure.csproj src/PersonalFinance.Infrastructure/
COPY src/PersonalFinance.Api/PersonalFinance.Api.csproj src/PersonalFinance.Api/

RUN dotnet restore src/PersonalFinance.Api/PersonalFinance.Api.csproj

COPY src/ src/

RUN dotnet publish src/PersonalFinance.Api/PersonalFinance.Api.csproj \
    -c Release \
    --no-restore \
    -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime

WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_HTTP_PORTS=8000

EXPOSE 8000

USER $APP_UID

ENTRYPOINT ["dotnet", "PersonalFinance.Api.dll"]