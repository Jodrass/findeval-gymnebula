#!/bin/sh
iptables -F DOCKER-USER
iptables -A DOCKER-USER -m conntrack --ctstate RELATED,ESTABLISHED -j RETURN
iptables -A DOCKER-USER -i ens+ -p tcp -m conntrack --ctorigdstport 80 -j RETURN
iptables -A DOCKER-USER -i ens+ -p tcp -m conntrack --ctorigdstport 443 -j RETURN
iptables -A DOCKER-USER -i ens+ -j DROP
iptables -A DOCKER-USER -j RETURN
