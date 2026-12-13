REVOKE ALL PRIVILEGES ON gymnebula.* FROM 'gymnebula'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON gymnebula.* TO 'gymnebula'@'%';
DROP USER IF EXISTS 'root'@'%';
FLUSH PRIVILEGES;
