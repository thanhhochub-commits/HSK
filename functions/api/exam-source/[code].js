import {cues} from "../../_lib/hsk-exam-cues.js";
// Anonymous source adapter: never uses owner credentials or changes Drive sharing.
const assets={
  "H10901": {
    "pdf": [
      "1PW6GIFMmC7v_57rfEm9fALD3vrTdpYOb",
      576400,
      "ee34c090b7566b78b131445a8c8fe05c41b3a5729e63745dccf3a599217e494d"
    ],
    "audio": [
      "1XLIQnUWvknGqLXTS1DWand0zz2YVHCDm",
      1750337,
      "a4950a678971c91ad74f1b4077343ba05796d5b2e47d67db37bc78343876e166"
    ]
  },
  "H10902": {
    "pdf": [
      "1qLI4pfW3PX-XsbimUc4X3OeLYF1f9Vyw",
      920017,
      "d02de7e1cbcf19ed5bffa7d8e8ffc1c97a2526d2add6f10fbb874384ca69e976"
    ],
    "audio": [
      "1d0zXm4ZoYESFX_SXe-rw9Bpylbbpz-Ix",
      1736022,
      "e4d1d7ae63c97f68e386e73cb4839056713f6db3b52a931e58bf7165cea6f671"
    ]
  },
  "H11003": {
    "pdf": [
      "19bAAn0n17hNEXWNfnXmMOf8MqTtp3_Ds",
      575786,
      "0b73959e883d1ce165c0bb72adb7418e873712bc17833ba4cd22a86b4ef945c3"
    ],
    "audio": [
      "1Sr0-zlSKaR_vW8PC849R6rZZe57f-TnJ",
      1768832,
      "5c6d6cd60dcb4a46387b2db8cac2f401070d9eeadd9089d3b41c6a10530aa6bd"
    ]
  },
  "H11004": {
    "pdf": [
      "1nAQIb3jFmfvwPqaFMeImVVrPGnhryjsM",
      582934,
      "6cfc45c511fb847ebc9b729d9e4e2f6d356aaa47902e782042cb548ee670f097"
    ],
    "audio": [
      "1Xr6oc-B54Znu-Mp8YZB_zXzC1dPGqLtu",
      1757024,
      "b532381094b08c06d72fa2a68d00c9049659fbde918e9957057a7ec6b3bef04c"
    ]
  },
  "H11005": {
    "pdf": [
      "1T8m_59BtSleE6vC4BnL-vpBkCDM9rBUF",
      548298,
      "655c0bc377f604d967bbfa8c0b50c00d1fa8f7a20dce0b88a5fa073a05a07af9"
    ],
    "audio": [
      "1bf3e-kcvG26qfWm3kkP9ft4foVCthwIZ",
      1847512,
      "d69b20c1755db758c341f79d3e5794a812771092a6701c7319014bebe67ce1e6"
    ]
  },
  "H11006": {
    "pdf": [
      "16jhJef_uvICeDKTJcXl1pv75AK22Ozyp",
      532324,
      "e30c1e6466e8810c7d9c65821ceab07a64aa1b3e30069167f39fc080c65f9ac6"
    ],
    "audio": [
      "1ILmt_MIXSSw86ASasDP7VEEwqg0iL1gq",
      5722454,
      "4c326ec4cdae424f3621d3dbda90906a397ccc4cd44a35a92b08bae270f3260a"
    ]
  },
  "H11329": {
    "pdf": [
      "1jAJcq0Sa63LO-H9sqq2qQ19vm8h5blCm",
      749827,
      "9d18387aedc2e89fa4bb2be7d5a0b0c6a6528b87fdde19eb3bd323b7923d0eba"
    ],
    "audio": [
      "1-D8qO-SUMTvD1VhE1theE9_iIGeYqtWD",
      6094232,
      "f8323a033848f660ba0897709be6ea320a2c4ef3db353c506ab08bae3d90db6e"
    ]
  },
  "H11330": {
    "pdf": [
      "1knqKNKaClQeTkZi44ivPcaT-peVpi0UI",
      807304,
      "4249e4234b05c7a26a167fd7da54a48d7fa98775c54295cf8f3f8e9010ca0fb9"
    ],
    "audio": [
      "19BkACyPFATXhbF9nIZP9SVgY6E16SNke",
      5787744,
      "4d0901a26e28994a49bea8e4aa994249a0c5c66042f079c437ac937a7b59f35f"
    ]
  },
  "H11331": {
    "pdf": [
      "14EHInm9eqFZutyorCroHiCS60_MD2MOW",
      690647,
      "f595933654745f2e28f7a043e89942aa10ca6674ed5f9f1cbbb6ec1ce154e70d"
    ],
    "audio": [
      "1dsaZ3M9Qg_EiUsCjh8vO6ADx1FImnRzS",
      5999526,
      "854861f656275bf0c94e57cbe1834fe077af1409b57e1ce7352af76ffbceb52f"
    ]
  },
  "H11332": {
    "pdf": [
      "1XYw4XLs935CZFkXc81VWo3lliZq7Ba-C",
      750274,
      "8a48c434b5dea5e5f1944c71a5f4505698adecda462154c7b19590f3e90d6a2a"
    ],
    "audio": [
      "1PTCNDgx8KJxd3IbAlGtU9gzn7z4GWJTQ",
      5943612,
      "046f8ff6e69060919c2242707c41919c2b06c48e16a6a881480b7525fcccda60"
    ]
  },
  "H11334": {
    "pdf": [
      "1rSfuseUNPezweHtF_VboyZrgpk8OrcL0",
      708774,
      "af4d1eff251578697d0d312d092a336301f57c1a9bf4003d7c554bd6a7b301b8"
    ],
    "audio": [
      "12dbd4BQiBxhnJWpb8SWoKzzqRa84bS6y",
      5875838,
      "c401bdf11dfb3d6b78ac5bea77964b0e2586819ee85292ac7d3b6f89cf49d74b"
    ]
  },
  "H11335": {
    "pdf": [
      "1z-Q44zzEi7WP-yMazmUiIu9Tu7m_YxBM",
      915272,
      "bbb58697727c5a64d6c43f4d95e158c59a9212486458995630548b3848b9f544"
    ],
    "audio": [
      "1lmZN7DHKMQcl-iM9vgYk0aW9ArYFXP2t",
      5715557,
      "12a86e4657ed33a298bb539493f7732c93438112094aa2b47403b30b2fdb1e67"
    ]
  }
};
Object.assign(assets,{"H20901":{"pdf":["1iaX2RT_OvxE8NIQFL2I3LvHghXlPa0JG",560065,"9a74742f0a052c755ddf9819e010b1e2ca1bf3be8bb168207330ac2e736080f2"],"audio":["1GFq3BQLAzb62MpxM4eC_sxmEYeDSuyei",3121983,"e6d84aa99f1b3f1b834004cb55bd4803ca6ccadfc59415277f70d6307557d1e1"]},"H20902":{"pdf":["14EpxEkjRhpsJ4PLGGEYrAHtuveYLpuBW",581422,"38305b5a786f0b174e38ce076f19ae4ad885d6e0aa288ba5d10f3436f6aea815"],"audio":["1Hj0MGVm57RV0n-RmNd_Bf1OfB4obEYbz",3117699,"2d09abbe8efa245e5b29e51583191a432a473d6046707f81121db5357fbdc436"]},"H21003":{"pdf":["1DHm-MnvMP9474Y8hTQvyhEn_2ppYngxn",564208,"c0055c84ddd697646755fb77f4dcc14eb8709d6c67dc416625302f7ba61dfa84"],"audio":["1bTbVl62TIZZe61Z5i8Z_mJZIybvmn405",3140478,"14dc54ff7f6337db53057ffa8cf1d471337d0e397549c838191fa0db1d59d36a"]},"H21004":{"pdf":["1hjo3h9pCVZxSx70j032tl1zCrpN87h2v",560426,"5fa0611872af9aa2fb21d597288e18a533273292ba74c9d3ce3e3e4d1c1bd014"],"audio":["1eEyylvhvQonIZ2AnITIICMwyDmP-1c2U",3161794,"115b0cc0d9ee1b543885f696d8fb3962a55018982aacd25f6026ba2376fe5a87"]},"H21005":{"pdf":["12My5BEixpnnyPXKFDvk2VrTOObGHnYH1",545753,"71d1ed5dad582dd2559b8f70a5f2707c076533aca50612b2d78cc8897a3216fc"],"audio":["1ZupOpo-wPZjwMBasPLdjLIDco45YX9nL",3087815,"bc9676464e39d7274856ec8d5e729ab69a83272250a6e02b2f8274f35ba0bd3e"]},"H21006":{"pdf":["1nkGqv3w5SqaRIA_Kq-Z4NZ8k0P5TMMcc",483942,"cf8d55736a26a12b07c212f296770f041586ccf8fc67c314193dff830552a010"],"audio":["1veYEZTAGN4KGrYEkERlI3WyKpOoJ4Rla",11163927,"d9ac4f4ac7ca96de79d0bb72298dcc8f849911383510eec38ca620e2f9879527"]},"H21329":{"pdf":["1yEEvJMZZXEWwAx8hlbxgtqGGBXF7SERe",695113,"a6ec9a5ab7329e71648810f314ec34aaa9da4b79e9dee43390e6bfe8b333859c"],"audio":["1TtTdJOv9orhgERuEJP2FhN5mxE7661uX",11780328,"cba272369a6f37f48bb73d12ecb9bbc834e4fc4a3076b31f3ae72f8f590c6ca0"]},"H21330":{"pdf":["1iK2Aenek1DYmbIiiQICJ5tGr_Dt2L9Kh",701753,"e990edad226ee2069ecfb53bd3a61bed573a2d6128f925ba43d9a4fd36775507"],"audio":["14zPv6SjzJ8JBRfHpZWzQUTYdX7edaaLS",10951846,"8111556a2dd4f71b8595ea0d6ab117b12447b0acb5405c4d32e4fbeec18c4ce7"]},"H21331":{"pdf":["1rkQVO14zum7LwhlprutSazJeNTLNon7n",630554,"2bca86913da6d634a4b223f567f224357376970a047c76f72d770d575f37ea89"],"audio":["1iChztoQZLqwp44wAQybtsl_K6XjBOnta",11188086,"97d71e8f20e88cb4e04c99a1128a55ef9a44c1d64b1ace88d778f4d5d432d356"]},"H21332":{"pdf":["1-5io6aUps3k_n-Fd_hi-NhxKTGzp0pdp",658766,"c142f92ffafc3dab0b46d9c3e38ad3fb50d889cd3da9ce884c239eb12f7a4a78"],"audio":["1sgaSWYehgX6enea9HTpHwxVnyz6KBQA6",11640983,"9ae0a01365f7ab5093fb980fa89f6ddfee5a75420d2fbd2faa21e1bf83cf144e"]},"H21334":{"pdf":["1utm7Y-ltA6VCX9RGmF3AnM-CMKpdzbQK",658139,"6e1f31dca8e9b7e44e308ef1d9995f3b8e37ac3f1745dcc40e8e6cc643ce2a55"],"audio":["1--QDeveKr7CDVV-zc_UFl0MVSpDXlGEs",11524755,"08070a507f940769a3955dcc09cebfd042af64b4f21d7cfde27c8c584dde63ce"]},"H21335":{"pdf":["1BOTg9HLaVJCeMi5UGo4f6ipPURD2KIB_",873520,"ecb6a926d939f0ec975df48ea103fc13d2071ed692404af7071b411718e30d5a"],"audio":["1tGquyQ4CcajxDQtoZDJsV2O8X0P_lcqd",11240714,"60c2766128f7b94c3621d044c8f0ff53adbbef19b3d50ff80282874766df99eb"]}});
Object.assign(assets,{"H31001":{"pdf":["1fO6d-MOE4uEcwCgTjmfDoqJULZ9LgggD",12582912,null],"audio":["1LKbBDgv47HSFH5OvpILy9Lg1HJf_DyYm",41943040,null]},"H31002":{"pdf":["10ELPxy5-O-4G4qJK71d4YJ_mK-Abmdkd",12582912,null],"audio":["1cS3IbG4sh2KfRcOEMjV01gKefeHuwq4s",41943040,null]},"H31003":{"pdf":["18vHOFj66VRoQohsbS1Usw49P3dQJ00nf",12582912,null],"audio":["1tog7R6DsIepcqAoToqxuLsPuxtZMMOB5",41943040,null]},"H31004":{"pdf":["1CpW-ndzROgpC1u_ODIdYkO_HTAsbUJeB",12582912,null],"audio":["1D-Nklohcj1U3Nk7avyzGUmunBS2rxrk6",41943040,null]},"H31005":{"pdf":["1tilQsNjG8B0mk7W9P83fMH-X2rq-GmlU",12582912,null],"audio":["1J9Ge6JmJYSbAoI_cQDwyKJ1jFH7T2ZpV",41943040,null]},"H31006":{"pdf":["17UY3d9QN9xJnlrFgkzPc_Y06JpdDeWN_",12582912,null],"audio":["1iXcQAA2MYF3cauXwKBvuT_N3KaRiiJFV",41943040,null]},"H31007":{"pdf":["1AXYPX7cl_qceiwnBW_pThr0DwJlu7HSj",12582912,null],"audio":["17VqQPS7uYCSteAVND1c2MS67XjwMsDKv",41943040,null]},"H31008":{"pdf":["1LLNCTsw90BNL-aHsMnpH1YTqddgWzz3C",12582912,null],"audio":["1CYEY3JUCnt_3xC4fLcUpGGU_UrjqByME",41943040,null]},"H31327":{"pdf":["1ZJ6PudYtdGEAaGi-aAbUVSIfq3F8Y_1k",12582912,null],"audio":["1iiUtViqX46WDJ-vkm0OG5szglh9S4HCG",41943040,null]},"H31328":{"pdf":["1zFEkQrOgAsac5J3QdQI5w56OIn9k3cVt",12582912,null],"audio":["1qWBJvtoZTPQ-7yi01UgBBOSoW-q9RLhO",41943040,null]},"H31329":{"pdf":["1KyttutEmQpi_hZF7JJO2lZC0jh2a2ob-",12582912,null],"audio":["15QtiJMs5VThXzX5X-qChjTaOQ2paSxeK",41943040,null]},"H31330":{"pdf":["1rs-xAhyqB-Z42YBgQNBRfSi7Llv5SRnE",12582912,null],"audio":["1u6TkMBJ2Q2DVFMlQAtc4TenftRL-6N7Q",41943040,null]},"H31332":{"pdf":["1SLrSyjX-0yS5fDhqfsi7ZiHyp0q62ZQM",12582912,null],"audio":["19sC6NfXg4sb33s8_Y_2w4IMtcni_vWZ1",41943040,null]},"H31333":{"pdf":["1R3Yi0yzkXBO_zcWUpSTFTFfd-UHqumLy",12582912,null],"audio":["1n2OLDBfx_6YYPYIQ1NGiWZwAfEjU9-W2",41943040,null]},"H41001":{"pdf":["19d1syODX0wRZ6vB-fQwAfJ1CZ_1JV1rv",12582912,null],"audio":["1AUhvueJX-51t8VlxtvNgcdADPExHzRoO",41943040,null]},"H41002":{"pdf":["1vWySbgeyYDs6ylxlqdRcVbFpIbf0Fvec",12582912,null],"audio":["10vfKBbufWok2YzLCBVGnvqE2EHivVt5X",41943040,null]},"H41003":{"pdf":["1BAAFqZyimlieIPq-25uC6fieOi7BxMuQ",12582912,null],"audio":["1wavVaayM0WboNt89e5ecfvRA6tUutIaq",41943040,null]},"H41004":{"pdf":["1bGTE5KlOMR_agdb4r2bKu3W4PNA5FRPf",12582912,null],"audio":["1GtHeNn5EmWRv7XIP6a1CuefqbfAGpqrJ",41943040,null]},"H41005":{"pdf":["1ctGuBT3ccg42iCgIKdMgZ7lvTaMW6_Vi",12582912,null],"audio":["1RmG41ops2BMzlakuVoCOzTzRb4j0t37k",41943040,null]},"H41006":{"pdf":["1OqcQaJco60Vs3GF5msmwpWmji-FICH99",12582912,null],"audio":["1Ygap8lGb6X-80ahPO-nMobkILZmWEIam",41943040,null]},"H41008":{"pdf":["1XlCtrXScg1KYW9v52AB4YNaapjxRL_w6",12582912,null],"audio":["1UtHB2bxmZnzO56GRdpS2vBzZFoUGd1Zq",41943040,null]},"H41327":{"pdf":["1H7zipwVbyYLAe2OAUXoXw3fgfRFTFnMR",12582912,null],"audio":["10zD0lGD9J6bvE44ajQmfRoYvaYQ_mafK",41943040,null]},"H41328":{"pdf":["1Dd6bgEPXHL4sFbeDMtXeMC9XUkW3D_UU",12582912,null],"audio":["1v3Nrp4UCfbceYXwzC8SL_UPtd230H6rP",41943040,null]},"H41329":{"pdf":["1zjqzZISQeM2vGc39ZXswJYbUN_cq83Mo",12582912,null],"audio":["1rHYulOqgzDRWcUNrTFUW6CZiVUuxT1aC",41943040,null]},"H41330":{"pdf":["15dKyWbXXf3sa9YQeK4s8ftUgPewq3u7F",12582912,null],"audio":["1cABZk3YwbPaikQj7MwUQEyGl9efL7dV3",41943040,null]},"H41332":{"pdf":["1Uj5htT_jKOPi6mY6UGewwo665Q2jpzUH",12582912,null],"audio":["1EE4z8gb9mWHH6bZnkJM_Qn7nScxmD0VN",41943040,null]},"H41333":{"pdf":["1jWvzjwNanJosfTkQDE7F6uca8IGyAq2c",12582912,null],"audio":["19m8nuNpL8FKpK8FTVN3_f-QxMCYqnVHU",41943040,null]},"H51001":{"pdf":["1mLLNZJzGkKG842V-hE2X46nCzzGRIzTx",12582912,null],"audio":["1GrxZ7SjIRZbZKRHfX73E2nkinAlC8whI",41943040,null]},"H51002":{"pdf":["1mHLXX9EXf01rlYvTigkId4YyGBfNsz6J",12582912,null],"audio":["1uMtYLd7DdMz23pPGog2NS0939cbnKUmV",41943040,null]},"H51003":{"pdf":["1ZKlq-0wAdv_eAwwmZ_ojaGDVkoKChKm3",12582912,null],"audio":["1uoXKE5E4T4D77AIbvIFd98uHgtTy49tj",41943040,null]},"H51004":{"pdf":["12vEF7mVmG_Baid4TSiP7X1JIrq3Cfj3h",12582912,null],"audio":["1uG9nV2d0kmf4p_HOzQTgaIbDtxU46hdv",41943040,null]},"H51005":{"pdf":["1GUKHdn1GriOVgu9tzeIO2zijN5OjaZZh",12582912,null],"audio":["11RQvanO8FdEkv9hl7c23apkEFA9YaZWR",41943040,null]},"H51006":{"pdf":["1sCN1JgdRK2rnS9kkoDKwOXmy1jJj_jT3",12582912,null],"audio":["1RqMtRBqph-YXhMHr8GwrgHVdZ-ad7ig7",41943040,null]},"H51008":{"pdf":["1M5-YtYlZcnfM2WR-30w04y5y9Ig6khjm",12582912,null],"audio":["1bCKR0nJregXM7yheC-M_o9jMUuSi3aM5",41943040,null]},"H51113":{"pdf":["1mXmUZ17w3C_0u86uTwRfjR8BIxxqJcot",12582912,null],"audio":["1Lz3xBKJ6i1mVOiumCD0Trdi7X56jMwVo",41943040,null]},"H51327":{"pdf":["18yuHnEuexTGy41pEGQNjkn7eaQv9dGny",12582912,null],"audio":["1eA6JmIc9WbaVQIh6e_2g7VpGCcOItDLE",41943040,null]},"H51328":{"pdf":["1EfQUnNnKZYYkoIl8Pq_URak7idl482R3",12582912,null],"audio":["1ZHBsw-pQQyfDOnmesGVF6l7ql9Krd_Br",41943040,null]},"H51329":{"pdf":["1o7fo7r79CNuMcY3Qztd3qp_IXANFOjeS",12582912,null],"audio":["18a-pJqP5XyLEHrCYct4GVpeioDA5UsOx",41943040,null]},"H51330":{"pdf":["1rLhCKq5cprux2ORmE8vEpUoqanRf8GaO",12582912,null],"audio":["1vgFntxRu_mp7yX9GJemz9N7Tvm1h3Z1c",41943040,null]},"H51332":{"pdf":["1-inRRVRKeltIu49pe_CbVCSRFIi8ZIEG",12582912,null],"audio":["14gNPeSK8wZnUPH44265hAuZkXOQp4pEu",41943040,null]},"H51333":{"pdf":["1QyNzhi8FKmCRJL13yPdwLCEpiXi9L83Y",12582912,null],"audio":["1ewWu5MnxWkel9a2V--POfbXFKrp0Uo5U",41943040,null]},"H61001":{"pdf":["15zR6UJ2YiwNAp8nx9TDjf24q889m4YKH",12582912,null],"audio":["1L4D4vD6sZWMq6kw51t3dNPhxOKJhE0Nw",41943040,null]},"H61002":{"pdf":["1gX2JEj7JOVqAv5E1nM1N9Cv8QszynO9j",12582912,null],"audio":["1EtBVPJK0uKiVLULyQGyXvTan5NEYNILf",41943040,null]},"H61003":{"pdf":["1TrgR6AL-Hjvpo-EvuRwrFDJNk1OVY31X",12582912,null],"audio":["1vkNHWzmDhxy2C_aTVovOQJuz7GLCegDj",41943040,null]},"H61004":{"pdf":["19JwYD3VYlZ96mN9-lZ-WRJ-1jQ1rORT_",12582912,null],"audio":["1xQKWUYSxAA0mZtPpDMkGq5ZxIJg7dGrJ",41943040,null]},"H61005":{"pdf":["1eL_WcHsvzZN_sR4FZ0T3jDU7ff8Adjzt",12582912,null],"audio":["1lp7PuaitTTfstgfeCF0M3-j9W4Vx_ZPw",41943040,null]},"H61006":{"pdf":["1cV2PPZHSOPPZJ0LyiYxkBGOk3oXbZEK0",12582912,null],"audio":["13hGFIjNWUG1wfljnBdG8rwrFkhakuA_a",41943040,null]},"H61327":{"pdf":["1Yocbk-uiP3f8tU0haN-m0iRN0dmFIL_z",12582912,null],"audio":["1d4ByHLmhK1qTk0mfLcNFXVpFUINtum8P",41943040,null]},"H61328":{"pdf":["1U3N5nl97hyIgeJfTey1HAewriNEe_yfU",12582912,null],"audio":["1zUvEponO1wTiqHeuerTLGpvD0o43C1N-",41943040,null]},"H61329":{"pdf":["1g2RKhtQ-JUPRaNqFYfaxwWmZco0uu5hU",12582912,null],"audio":["199objdj9iNRn_g1bmgx_pjzGsnurRmIJ",41943040,null]},"H61330":{"pdf":["1k9b0cwd5_CZwFytSF_cQDytjOQITxNE6",12582912,null],"audio":["1aB54xRMgPQhEXywWYGDV2No30XTfo9vu",41943040,null]},"H61332":{"pdf":["1cEIkl6ou95u_qTKgVWYcTWVEcJBPENao",12582912,null],"audio":["1fA5kuBf0C9auuVLo480_e8lr35CTNKZs",41943040,null]},"H61333":{"pdf":["1D8CPTLbopeNDOFLyFY8dSZ9sm67evtzj",12582912,null],"audio":["1e1lU_uSFnDaSDH0Q0FAXBipibV26FcYg",41943040,null]}});
function fail(status){return new Response("Source unavailable; use your authorized copy.",{status,headers:{"Cache-Control":"no-store","Content-Type":"text/plain; charset=utf-8"}});}
function audioByteRange(value,length){
 if(value===null)return null;
 const m=/^bytes=(\d*)-(\d*)$/i.exec(value.trim());
 if(!m||(!m[1]&&!m[2])||length<=0)return false;
 let start,end;
 if(!m[1]){
  const suffix=Number(m[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return false;
  start=Math.max(0,length-suffix);end=length-1;
 }else{
  start=Number(m[1]);end=m[2]?Number(m[2]):length-1;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=length||end<start)return false;
  end=Math.min(end,length-1);
 }
 return [start,end];
}
// Cuts the MP3 at question n. Browsers seek VBR MP3s up to 12 s off, so the cut is made by byte offset.
function fromQuestion(bytes,cue,n){
 const at=cue.q[n-1];if(!cue.h)return bytes.subarray(at);
 // A VBR stream needs its header frame, with the new length, for the player to show the right duration.
 const [start,end,tag]=cue.h,head=bytes.slice(start,tag+4),from=at-(end-start),view=new DataView(bytes.buffer);
 bytes.fill(0,from,at);bytes.set(head,from);
 const fields=from+head.length;view.setUint32(fields,3);view.setUint32(fields+4,cue.n[n-1]);view.setUint32(fields+8,bytes.length-from);
 return bytes.subarray(from);
}
// The mapped HSK 3–6 recordings have exact byte counts in the cue table.
// Forward a verified byte range instead of downloading and hashing the entire MP3 per seek.
async function audioSlice(id,size,lo,hi){
 const length=hi-lo+1;
 const r=await fetch("https://drive.usercontent.google.com/download?id="+id+"&export=download&confirm=t",{
  headers:{Range:"bytes="+lo+"-"+hi,"Accept-Encoding":"identity",Accept:"audio/mpeg,application/octet-stream"},
  redirect:"follow",signal:AbortSignal.timeout(45000)
 });
 const host=new URL(r.url).hostname;
 const declared=r.headers.get("content-length");
 if(!r.body||!(host==="drive.google.com"||host==="drive.usercontent.google.com"||host.endsWith(".googleusercontent.com"))||
    !/^(audio\/mpeg|application\/octet-stream)/i.test(r.headers.get("content-type")||"")||
    (declared!==null&&Number(declared)!==length)||
    !(r.status===206&&r.headers.get("content-range")==="bytes "+lo+"-"+hi+"/"+size||
      r.status===200&&length===size&&Number(declared)===size)){
   await r.body?.cancel();throw Error("Recording range unavailable");
 }
 return r;
}
async function mappedAudio(request,id,cue,n){
 const offset=n?cue.q[n-1]:0;
 const prefix=n&&cue.h?cue.h[1]-cue.h[0]:0;
 const length=cue.s-offset+prefix;
 const range=audioByteRange(request.headers.get("Range"),length);
 if(range===false)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+length}});
 const [lo,hi]=range||[0,length-1],count=hi-lo+1;
 const headers={"Content-Type":"audio/mpeg","Content-Length":String(count),"Accept-Ranges":"bytes","X-Content-Type-Options":"nosniff","Cache-Control":"private, max-age=3600"};
 if(range)headers["Content-Range"]="bytes "+lo+"-"+hi+"/"+length;
 const reply=body=>new Response(body,{status:range?206:200,headers});
 if(lo>=prefix){
   const r=await audioSlice(id,cue.s,offset+lo-prefix,offset+hi-prefix);
   return reply(r.body);
 }
 // Rebuild a single Xing header frame. Its offsets are relative to this question.
 const [begin,end,tag]=cue.h,fields=tag+4-begin;
 const original=await audioSlice(id,cue.s,begin,end-1);
 const head=new Uint8Array(await original.arrayBuffer());
 if(head.length!==prefix)throw Error("Invalid MP3 frame");
 head.fill(0,fields);
 const view=new DataView(head.buffer);
 view.setUint32(fields,3);view.setUint32(fields+4,cue.n[n-1]);view.setUint32(fields+8,length);
 if(hi<prefix)return reply(head.slice(lo,hi+1));
 const tail=await audioSlice(id,cue.s,offset,offset+hi-prefix);
 const pipe=new FixedLengthStream(count);
 const writer=pipe.writable.getWriter();
 writer.write(head.subarray(lo)).then(()=>{
   writer.releaseLock();return tail.body.pipeTo(pipe.writable);
 }).catch(()=>{tail.body.cancel().catch(()=>{});pipe.writable.abort().catch(()=>{});});
 return reply(pipe.readable);
}
export async function onRequestGet({request,params}){
 const query=new URL(request.url).searchParams,kind=query.get("kind"),question=query.get("q"),code=String(params.code);
 if(!Object.prototype.hasOwnProperty.call(assets,code)||!["pdf","audio"].includes(kind))return fail(404);
 if(question!==null&&(kind!=="audio"||!/^[1-9]\d?$/.test(question)||!cues[code]?.q[question-1]))return fail(404);
 const [id,size,hash]=assets[code][kind];
 try{
  if(kind==="audio"&&!hash&&cues[code]?.s<=size)return await mappedAudio(request,id,cues[code],Number(question));
  const r=await fetch("https://drive.google.com/uc?export=download&id="+id,{redirect:"follow",headers:{"Accept":kind==="pdf"?"application/pdf":"audio/mpeg,application/octet-stream"},signal:AbortSignal.timeout(15000)});
  if(!r.ok)return fail(503);
  const host=new URL(r.url).hostname;
  if(host!=="drive.google.com"&&host!=="drive.usercontent.google.com"&&!host.endsWith(".googleusercontent.com"))return fail(503);
  if((r.headers.get("content-type")||"").includes("text/html"))return fail(503);
  const declared=Number(r.headers.get("content-length"));if(declared>size)return fail(503);
  const reader=r.body.getReader(),chunks=[];let length=0;
  for(;;){const {value,done}=await reader.read();if(done)break;length+=value.byteLength;if(length>size){await reader.cancel();return fail(503);}chunks.push(value);}
  if(hash&&length!==size)return fail(503);
  let bytes=new Uint8Array(length),at=0;for(const c of chunks){bytes.set(c,at);at+=c.byteLength;}
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
  if(hash&&digest!==hash)return fail(503);
  if(kind==='pdf'&&String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')return fail(503);
  if(kind==='audio'&&!(String.fromCharCode(...bytes.slice(0,3))==='ID3'||bytes[0]===255&&(bytes[1]&224)===224))return fail(503);
  if(question!==null){if(cues[code].s!==length)return fail(503);bytes=fromQuestion(bytes,cues[code],Number(question));length=bytes.length;}
  const headers={"Content-Type":kind==="pdf"?"application/pdf":"audio/mpeg","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
  // Only exam listening audio supports seek; preserve the existing PDF path.
  if(kind==="audio"){
   headers["Accept-Ranges"]="bytes";
   const range=audioByteRange(request.headers.get("Range"),length);
   if(range===false)return new Response(null,{status:416,headers:{...headers,"Content-Range":"bytes */"+length,"Content-Length":"0"}});
   if(range){
    const [start,end]=range;
    return new Response(bytes.subarray(start,end+1),{status:206,headers:{...headers,"Content-Range":"bytes "+start+"-"+end+"/"+length,"Content-Length":String(end-start+1)}});
   }
   headers["Content-Length"]=String(length);
  }
  return new Response(bytes,{headers});
 }catch(e){return fail(503);}
}