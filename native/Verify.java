import com.android.apksig.ApkVerifier;
import java.io.File;
class Verify {
    public static void main(String[] args) throws Exception {
        ApkVerifier.Result r=new ApkVerifier.Builder(new File(args[0])).build().verify();
        if(!r.isVerified()||!r.isVerifiedUsingV2Scheme()) throw new IllegalStateException(r.getErrors().toString());
        System.out.println("Android apksig: valid v2 signature");
    }
}
