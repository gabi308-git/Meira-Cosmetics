#!/usr/bin/env perl
# Meira social studio: tiny local server (core Perl only).
#   GET  /            -> studio files (this folder)
#   GET  /media/...   -> photos from --media DIR
#   POST /save/NAME.png -> writes the request body to --out DIR
# Listens on 127.0.0.1 only.
use strict; use warnings;
use IO::Socket::INET; use File::Basename qw(dirname); use File::Spec; use File::Path qw(make_path);

my %o = (port => 8130, media => '', out => '');
for (my $i = 0; $i < @ARGV; $i++) {
  if ($ARGV[$i] =~ /^--(port|media|out)$/) { $o{$1} = $ARGV[++$i]; }
}
my $root = dirname(File::Spec->rel2abs($0));
$o{out} ||= "$root/out";
make_path($o{out}) unless -d $o{out};

my %types = (html => 'text/html; charset=utf-8', js => 'text/javascript; charset=utf-8', css => 'text/css',
  json => 'application/json', png => 'image/png', jpg => 'image/jpeg', jpeg => 'image/jpeg', webp => 'image/webp', svg => 'image/svg+xml');

my $srv = IO::Socket::INET->new(LocalAddr => '127.0.0.1', LocalPort => $o{port}, Listen => 10, ReuseAddr => 1)
  or die "Cannot listen on $o{port}: $!\n";
$| = 1;
print "Studio on http://localhost:$o{port}/  media=$o{media}  out=$o{out}\n";

sub reply { my ($c, $code, $type, $body) = @_;
  print $c "HTTP/1.1 $code\r\nContent-Type: $type\r\nContent-Length: " . length($body) . "\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n$body"; }

while (my $c = $srv->accept) {
  binmode $c;
  my $line = <$c> // next;
  my ($method, $path) = $line =~ m{^(\w+)\s+(\S+)};
  my %h; while (my $l = <$c>) { last if $l =~ /^\r?\n$/; $h{lc $1} = $2 if $l =~ /^([^:]+):\s*(.*?)\r?\n$/; }
  $path //= '/'; $path =~ s/\?.*//; $path =~ s/%([0-9A-Fa-f]{2})/chr hex $1/ge;
  if (($method // '') eq 'POST' && $path =~ m{^/save/([\w.-]+\.png)$}) {
    my $name = $1; my $len = $h{'content-length'} || 0; my $buf = '';
    while (length($buf) < $len) { my $n = read($c, $buf, $len - length($buf), length($buf)); last unless $n; }
    open my $f, '>:raw', "$o{out}/$name" or do { reply($c, '500 Error', 'text/plain', "write failed"); close $c; next };
    print $f $buf; close $f; print "saved $o{out}/$name (" . length($buf) . " bytes)\n";
    reply($c, '200 OK', 'text/plain', "saved $name");
  } elsif (($method // '') eq 'GET' && $path !~ /\.\./) {
    my $file = $path eq '/' ? "$root/index.html"
      : ($path =~ m{^/media/(.+)} && $o{media}) ? "$o{media}/$1" : "$root$path";
    if (-f $file && open my $f, '<:raw', $file) { local $/; my $d = <$f>; close $f;
      my ($ext) = $file =~ /\.(\w+)$/; reply($c, '200 OK', $types{lc($ext // '')} // 'application/octet-stream', $d); }
    else { reply($c, '404 Not Found', 'text/plain', 'not found'); }
  } else { reply($c, '400 Bad Request', 'text/plain', 'bad request'); }
  close $c;
}
