-- Database per service (mesmo servidor Postgres, bancos isolados).
-- Em produção costuma ser instância/cluster separado; o princípio é o mesmo: ninguém faz JOIN cross-service.

CREATE DATABASE orders_db;
CREATE DATABASE payments_db;
