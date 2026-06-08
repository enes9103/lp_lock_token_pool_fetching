# LP Lock Token Pool Fetching (Own Indexer)

GoPlus API kullanmadan LP lock verisini kendi indexer'imiz ile zincirden ceker.
Bu sayede bağımsı bir fetching entegrasyonu sağlanır.

## Stack

- Backend: Node.js + Express + Viem + Prisma + PostgreSQL
- Next.js

## Nasil Calisir

1. `POST /api/indexer/sync` endpoint'i LP token kontratindaki `Transfer` eventlerini tarar.
2. Sistem PinkSale/UNCX/TeamFinance adapter listesine gore uygun locker kontratlarini otomatik dener.
3. Locker adreslerine giren (`IN`) ve cikan (`OUT`) hareketleri DB'ye yazar.
4. `GET /api/pools/locks` endpoint'i DB'den net locked snapshot dondurur.

## Kurulum

```bash
cp .env.example .env
npm install
npm run prisma:generate --workspace @app/api
npm run prisma:migrate --workspace @app/api
npm run dev
```

## API

- `GET /api/health`
- `GET /api/lockers?chainId=56`
- `POST /api/indexer/sync`
- `GET /api/pools/discover?chainId=56&pageSize=50`
- `GET /api/pools/locks?chainId=56&poolId=0x...`

`POST /api/indexer/sync` body:

```json
{
  "chainId": "56",
  "poolId": "0x0000000000000000000000000000000000000000"
}
```

## Notlar

- `poolId` parametresi token adresi degil, LP token/pair kontrat adresi olmalidir.
- TeamFinance adapter'i eklendi ancak resmi chain->contract listesi dogrulandikca adres seti genisletilmelidir.

## Adapter Mimarisi

Protocol/version bazli adapter yapisi:

- `apps/api/src/modules/locker/adapters/*.ts`: her locker protocolu icin ayri adapter
- `apps/api/src/modules/locker/adapters/registry.ts`: chain'e gore adapter secimi
- `apps/api/src/modules/locker/core/getLocksForTokenAdapterFactory.ts`: ortak `getLocksForToken` okuma mantigi
- `apps/api/src/modules/locker/core/normalizers.ts`: response normalizasyonu

Yeni bir platform eklemek icin:

1. `adapters/` altinda yeni dosya olustur (ornek: `teamfinance.v1.ts`)
2. `LockerAdapter` arayuzunu implement et
3. `registry.ts` icine adapter'i ekle
4. Gerekliyse yeni ABI/call kalibi icin `core/` altina yeni factory ekle
