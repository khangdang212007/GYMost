using GymOS.Models;
using Microsoft.EntityFrameworkCore;
namespace GymOS.Data;
public class GymDbContext(DbContextOptions<GymDbContext> options) : DbContext(options) {
 public DbSet<Gym> Gyms=>Set<Gym>(); public DbSet<User> Users=>Set<User>(); public DbSet<Member> Members=>Set<Member>(); public DbSet<Plan> Plans=>Set<Plan>(); public DbSet<Membership> Memberships=>Set<Membership>(); public DbSet<Payment> Payments=>Set<Payment>(); public DbSet<CheckIn> CheckIns=>Set<CheckIn>(); public DbSet<ClassSession> Classes=>Set<ClassSession>(); public DbSet<Booking> Bookings=>Set<Booking>();
 protected override void OnModelCreating(ModelBuilder b) {
  b.Entity<Gym>().HasIndex(x=>x.Slug).IsUnique(); b.Entity<User>().HasIndex(x=>new{x.GymId,x.Email}).IsUnique(); b.Entity<Member>().HasIndex(x=>x.QrCode).IsUnique(); b.Entity<Member>().HasIndex(x=>new{x.GymId,x.Id}); b.Entity<Member>().HasIndex(x=>new{x.GymId,x.Phone}); b.Entity<Payment>().HasIndex(x=>x.MembershipId).IsUnique(); b.Entity<Booking>().HasIndex(x=>new{x.ClassId,x.MemberId}).IsUnique();
  b.Entity<User>().HasOne(x=>x.Gym).WithMany(x=>x.Users).HasForeignKey(x=>x.GymId); b.Entity<Member>().HasOne(x=>x.Gym).WithMany(x=>x.Members).HasForeignKey(x=>x.GymId); b.Entity<Plan>().HasOne(x=>x.Gym).WithMany(x=>x.Plans).HasForeignKey(x=>x.GymId); b.Entity<Membership>().HasOne(x=>x.Member).WithMany(x=>x.Memberships).HasForeignKey(x=>x.MemberId); b.Entity<Membership>().HasOne(x=>x.Plan).WithMany(x=>x.Memberships).HasForeignKey(x=>x.PlanId); b.Entity<Membership>().HasOne(x=>x.Payment).WithOne(x=>x.Membership).HasForeignKey<Payment>(x=>x.MembershipId); b.Entity<CheckIn>().HasOne(x=>x.Member).WithMany(x=>x.Checkins).HasForeignKey(x=>x.MemberId); b.Entity<ClassSession>().HasOne(x=>x.Gym).WithMany(x=>x.Classes).HasForeignKey(x=>x.GymId); b.Entity<Booking>().HasOne(x=>x.Class).WithMany(x=>x.Bookings).HasForeignKey(x=>x.ClassId); b.Entity<Booking>().HasOne(x=>x.Member).WithMany(x=>x.Bookings).HasForeignKey(x=>x.MemberId);
 }
}
